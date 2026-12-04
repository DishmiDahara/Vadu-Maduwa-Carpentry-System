package com.woodcraftpro.repository;

import com.woodcraftpro.model.OrderAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderAttachmentRepository extends JpaRepository<OrderAttachment, Long> {
}
