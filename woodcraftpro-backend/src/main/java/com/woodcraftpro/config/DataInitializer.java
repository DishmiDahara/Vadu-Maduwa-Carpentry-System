package com.woodcraftpro.config;

import com.woodcraftpro.model.Category;
import com.woodcraftpro.model.User;
import com.woodcraftpro.model.WorkshopSettings;
import com.woodcraftpro.repository.CategoryRepository;
import com.woodcraftpro.repository.UserRepository;
import com.woodcraftpro.repository.WorkshopSettingsRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final WorkshopSettingsRepository settingsRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.initial-username:}")
    private String initialUsername;

    @Value("${app.admin.initial-password:}")
    private String initialPassword;

    public DataInitializer(
            UserRepository userRepository,
            WorkshopSettingsRepository settingsRepository,
            CategoryRepository categoryRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Upgrade any legacy plain-text passwords in users table to BCrypt
        List<User> allUsers = userRepository.findAll();
        for (User u : allUsers) {
            String pwd = u.getPassword();
            if (pwd != null && !pwd.startsWith("$2a$") && !pwd.startsWith("$2b$") && !pwd.startsWith("$2y$")) {
                u.setPassword(passwordEncoder.encode(pwd));
                userRepository.save(u);
            }
        }

        // 2. Ensure at least one admin user exists when bootstrap credentials are supplied via environment variables
        if (initialUsername != null && !initialUsername.isBlank()
                && initialPassword != null && !initialPassword.isBlank()
                && userRepository.findByUsername(initialUsername.trim()).isEmpty()) {
            User admin = User.builder()
                    .username(initialUsername.trim())
                    .password(passwordEncoder.encode(initialPassword))
                    .email("info@wadumaduwa.lk")
                    .fullName("Dhara Gajanayaka (Master Carpenter)")
                    .role("ROLE_ADMIN")
                    .active(true)
                    .build();
            userRepository.save(admin);
        }

        // 3. Ensure default WorkshopSettings exist (single source of truth for public & admin)
        if (settingsRepository.count() == 0) {
            String defaultCarpenters = "[\"Dhara Gajanayaka\",\"Somadasa Silva\",\"Nimal Bandara\",\"Ruwan Perera\"]";
            String defaultTemplates = "{"
                    + "\"NEW\":\"Ayubowan {name}, we received your Wadu Maduwa custom order {orderNumber} ({item}). Our master carpenter will review your requirements and contact you shortly.\","
                    + "\"UNDER_REVIEW\":\"Ayubowan {name}, we are currently reviewing your order {orderNumber} ({item}) and timber selection ({wood}).\","
                    + "\"SITE_VISIT_SCHEDULED\":\"Ayubowan {name}, your site measurement visit for order {orderNumber} ({item}) is scheduled for {siteVisitDate}.\","
                    + "\"CONFIRMED\":\"Ayubowan {name}, your custom carpentry order {orderNumber} ({item}) is confirmed and queued for production.\","
                    + "\"IN_PRODUCTION\":\"Ayubowan {name}, great news! Crafting has started on your order {orderNumber} ({item}) in {wood}.\","
                    + "\"FINISHING\":\"Ayubowan {name}, your order {orderNumber} ({item}) is now in the sanding and polishing stage.\","
                    + "\"READY_FOR_DELIVERY\":\"Ayubowan {name}, your order {orderNumber} ({item}) is ready for delivery and fitting! Please let us know a convenient date.\","
                    + "\"COMPLETED\":\"Ayubowan {name}, thank you for choosing Wadu Maduwa for order {orderNumber}! We hope you love your woodwork.\","
                    + "\"ON_HOLD\":\"Ayubowan {name}, your order {orderNumber} is currently on hold ({reason}). Please contact us to proceed.\","
                    + "\"CANCELLED\":\"Ayubowan {name}, your order {orderNumber} has been cancelled ({reason}). Contact us anytime if you wish to reorder.\""
                    + "}";

            WorkshopSettings settings = WorkshopSettings.builder()
                    .workshopName("වඩු මඩුව (Wadu Maduwa Carpentry Workshop)")
                    .tagline("Master Carpentry & Architectural Woodwork Since 1996")
                    .phone("076 328 8611")
                    .officePhone("034 228 5162")
                    .whatsapp("94763288611")
                    .email("info@wadumaduwa.lk")
                    .address("Rendapala, Dodangoda, Kalutara, Sri Lanka")
                    .mapsUrl("https://maps.app.goo.gl/yzoz7pPtRuo15tSK6")
                    .openingHours("Mon - Sat : 8:00 AM - 6:00 PM")
                    .sundayNote("Sunday : Closed")
                    .leadCarpenter("Dhara Gajanayaka (Master Carpenter)")
                    .carpentersJson(defaultCarpenters)
                    .whatsappTemplatesJson(defaultTemplates)
                    .build();
            settingsRepository.save(settings);
        } else {
            // Migrate legacy default contact/WhatsApp number to 0763288611 if unchanged
            List<WorkshopSettings> existing = settingsRepository.findAll();
            if (!existing.isEmpty()) {
                WorkshopSettings s = existing.get(0);
                boolean changed = false;
                if ("077 376 9849".equals(s.getPhone()) || "0773769849".equals(s.getPhone())) {
                    s.setPhone("076 328 8611");
                    changed = true;
                }
                if ("94773769849".equals(s.getWhatsapp())) {
                    s.setWhatsapp("94763288611");
                    changed = true;
                }
                if (changed) {
                    settingsRepository.save(s);
                }
            }
        }

        // 4. Seed default categories if empty
        if (categoryRepository.count() == 0) {
            categoryRepository.save(Category.builder()
                    .name("Wooden Doors")
                    .description("Carved solid entrance doors, room doors and timber frames")
                    .imageUrl("/images/doors/IMG_6930.PNG")
                    .build());
            categoryRepository.save(Category.builder()
                    .name("Pantry Cupboards")
                    .description("Custom fitted modular kitchen pantry cupboards and counter units")
                    .imageUrl("/images/cupboards/IMG_7175.PNG")
                    .build());
            categoryRepository.save(Category.builder()
                    .name("Staircases & Railings")
                    .description("Architectural solid timber staircases, handrails and balusters")
                    .imageUrl("/images/stairs/IMG_7160.PNG")
                    .build());
        }
    }
}
