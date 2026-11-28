package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/** Additive column vs. original schema.sql: is_read (nullable, defaults
 * false) — the frontend's mockNotifications include a `read` flag. */
@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(length = 40)
    private String type;

    @Column(length = 20)
    private String channel;

    @Column(length = 255)
    private String message;

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "is_read")
    @Builder.Default
    private Boolean isRead = false;

    @PrePersist
    void onCreate() {
        if (sentAt == null) sentAt = Instant.now();
    }
}
