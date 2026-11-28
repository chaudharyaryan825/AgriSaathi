package com.agrisaathi.repository;

import com.agrisaathi.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findByUserIdOrderBySentAtDesc(String userId);
    List<Notification> findByUser_PhoneOrderBySentAtDesc(String phone);
}
