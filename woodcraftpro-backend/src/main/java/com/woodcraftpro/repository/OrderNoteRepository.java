package com.woodcraftpro.repository;

import com.woodcraftpro.model.OrderNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderNoteRepository extends JpaRepository<OrderNote, Long> {
}
