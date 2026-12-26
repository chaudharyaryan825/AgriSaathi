package com.agrisaathi.config;

import com.agrisaathi.service.MandiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Saves the government feed's prices into mandi_price_history so the app can show the last few days
 * (the feed itself only serves the current day). Runs at startup and twice a day (IST), for the states in
 * app.mandi.snapshot-states (comma separated).
 */
@Component
public class MandiSnapshotJob {

    private static final Logger log = LoggerFactory.getLogger(MandiSnapshotJob.class);

    private final MandiService mandi;

    @Value("${app.mandi.snapshot-states:Uttar Pradesh,Bihar}")
    private String states;

    public MandiSnapshotJob(MandiService mandi) {
        this.mandi = mandi;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onStart() {
        Thread t = new Thread(this::run, "mandi-snapshot-startup");
        t.setDaemon(true);
        t.start();
    }

    @Scheduled(cron = "0 0 19,23 * * *", zone = "Asia/Kolkata")
    public void scheduled() {
        run();
    }

    void run() {
        for (String state : states.split(",")) {
            String s = state.trim();
            if (s.isEmpty()) continue;
            try {
                mandi.captureSnapshot(s);
            } catch (Exception e) {
                log.warn("Mandi snapshot failed for '{}': {}", s, e.toString());
            }
        }
    }
}
