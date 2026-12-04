package com.woodcraftpro.repository;

import com.woodcraftpro.model.CustomOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomOrderRepository extends JpaRepository<CustomOrder, Long> {

    Optional<CustomOrder> findByOrderNumber(String orderNumber);

    List<CustomOrder> findByArchivedFalseOrderByCreatedAtDesc();

    List<CustomOrder> findByArchivedTrueOrderByArchivedAtDesc();

    List<CustomOrder> findByNormalizedPhoneOrderByCreatedAtDesc(String normalizedPhone);

    List<CustomOrder> findByNormalizedPhoneAndFurnitureTypeIgnoreCaseAndCreatedAtAfter(
            String normalizedPhone, String furnitureType, LocalDateTime after
    );

    @Query("SELECT o.orderNumber FROM CustomOrder o WHERE o.orderNumber LIKE :prefix ORDER BY o.orderNumber DESC")
    List<String> findOrderNumbersByPrefix(@Param("prefix") String prefix);
}
