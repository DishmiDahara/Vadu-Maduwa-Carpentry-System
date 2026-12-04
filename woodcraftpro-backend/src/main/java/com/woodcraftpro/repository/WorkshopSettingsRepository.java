package com.woodcraftpro.repository;

import com.woodcraftpro.model.WorkshopSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WorkshopSettingsRepository extends JpaRepository<WorkshopSettings, Long> {
}
