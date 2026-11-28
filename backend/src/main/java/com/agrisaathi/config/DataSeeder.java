package com.agrisaathi.config;

import com.agrisaathi.entity.*;
import com.agrisaathi.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Seeds reference/demo data on a fresh database (idempotent — checks
 * count()==0 per table). Small and readable on purpose, per project
 * requirements ("do not put huge datasets in source code").
 *
 * Demo login for manual testing / first frontend run:
 *   phone: 9999999999   password: demo1234
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final LandProfileRepository landProfileRepository;
    private final MandiPriceRepository mandiPriceRepository;
    private final DiversificationOptionRepository diversificationOptionRepository;
    private final SeedRepository seedRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    /** Demo data = a known demo login and made-up market/seed rows. MUST be false in production (APP_DEMO_DATA=false). */
    @Value("${app.demo-data:true}")
    private boolean demoData;

    public DataSeeder(
            UserRepository userRepository,
            LandProfileRepository landProfileRepository,
            MandiPriceRepository mandiPriceRepository,
            DiversificationOptionRepository diversificationOptionRepository,
            SeedRepository seedRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.landProfileRepository = landProfileRepository;
        this.mandiPriceRepository = mandiPriceRepository;
        this.diversificationOptionRepository = diversificationOptionRepository;
        this.seedRepository = seedRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!demoData) return;
        if (mandiPriceRepository.count() == 0) seedMandi();
        if (diversificationOptionRepository.count() == 0) seedDiversification();
        if (seedRepository.count() == 0) seedSeeds();
        if (userRepository.count() == 0) seedDemoUser();
    }

    private void seedMandi() {
        LocalDate today = LocalDate.now();
        record Row(String crop, String mandi, String district, double km, double price, double pct) {}
        List<Row> rows = List.of(
                new Row("Wheat", "Bareilly Mandi Samiti", "Bareilly", 6, 2150, 2.1),
                new Row("Wheat", "Aonla Mandi", "Bareilly", 24, 2130, 1.0),
                new Row("Mustard", "Bareilly Mandi Samiti", "Bareilly", 6, 5400, 1.2),
                new Row("Wheat", "Shahjahanpur Anaj Mandi", "Shahjahanpur", 9, 2140, 1.5),
                new Row("Wheat", "Rampur Mandi Samiti", "Rampur", 8, 2205, 4.0),
                new Row("Wheat", "Meerut Anaj Mandi", "Meerut", 5, 2160, 1.8),
                new Row("Mustard", "Jaipur Krishi Upaj Mandi", "Jaipur", 11, 5380, 0.9),
                new Row("Wheat", "Ludhiana Grain Market", "Ludhiana", 7, 2190, 2.4),
                new Row("Potato", "Ludhiana Grain Market", "Ludhiana", 7, 1180, 3.0),
                new Row("Wheat", "Karnal Anaj Mandi", "Karnal", 6, 2175, 2.0),
                new Row("Gram (Chana)", "Indore Chhawni Mandi", "Indore", 10, 5150, 0.6)
        );
        mandiPriceRepository.saveAll(rows.stream().map(r -> MandiPrice.builder()
                .crop(r.crop()).mandiName(r.mandi()).district(r.district())
                .distanceKm(r.km()).priceQtl(r.price()).changePct(r.pct())
                .priceDate(today).build()).toList());
    }

    private void seedDiversification() {
        diversificationOptionRepository.saveAll(List.of(
                DiversificationOption.builder().type("Dairy (2 cows)").estMonthlyIncome(15000.0)
                        .notes("Best where fodder land is available alongside crop land.")
                        .minLandAcres(0.0).lowStartupCost(false).build(),
                DiversificationOption.builder().type("Poultry layer unit").estMonthlyIncome(8000.0)
                        .notes("Low space requirement, quick returns within 6-8 weeks.")
                        .minLandAcres(0.0).lowStartupCost(true).build(),
                DiversificationOption.builder().type("Agroforestry (Poplar)").estMonthlyIncome(null)
                        .notes("Long-term asset; intercropping possible in early years.")
                        .minLandAcres(1.0).lowStartupCost(false).build(),
                DiversificationOption.builder().type("Beekeeping").estMonthlyIncome(6000.0)
                        .notes("Low land requirement, high margin, boosts nearby crop pollination.")
                        .minLandAcres(0.0).lowStartupCost(true).build()
        ));
    }

    private void seedSeeds() {
        seedRepository.saveAll(List.of(
                Seed.builder().crop("Wheat").variety("HD-3086").note("High yield, rust resistant")
                        .certificationNo("IC-0559690").vendorRef("UP State Seed Corp - Bareilly Depot").build(),
                Seed.builder().crop("Wheat").variety("PBW-725").note("Early sowing, good for Rabi")
                        .certificationNo("IC-0598101").vendorRef("Krishi Vigyan Kendra, Bareilly").build(),
                Seed.builder().crop("Wheat").variety("DBW-187").note("Drought-tolerant zone pick")
                        .certificationNo("IC-0612212").vendorRef("National Seeds Corporation").build(),
                Seed.builder().crop("Mustard").variety("Pusa Bold").note("High oil content, wide adaptability")
                        .certificationNo("IC-0433310").vendorRef("UP State Seed Corp - Bareilly Depot").build()
        ));
    }

    /** Demo login: phone 9999999999 / password demo1234 — lets anyone
     * running the backend for the first time see a fully populated
     * profile immediately, without going through onboarding. */
    private void seedDemoUser() {
        User demo = User.builder()
                .name("Ramesh Kumar")
                .phone("9999999999")
                .passwordHash(passwordEncoder.encode("demo1234"))
                .language("en")
                .incomeBand("1-3 LPA")
                .build();
        userRepository.save(demo);

        LandProfile land = LandProfile.builder()
                .user(demo)
                .acreage(2.0)
                .soilType("Loamy")
                .district("Bareilly")
                .state("Uttar Pradesh")
                .city("Bareilly")
                .landAreaRaw("2")
                .landUnit("acre")
                .waterLevel("good")
                .irrigationSource("Borewell")
                .pastCrops("Wheat,Mustard")
                .build();
        landProfileRepository.save(land);

        notificationRepository.save(Notification.builder()
                .user(demo).type("price_alert").channel("app")
                .message("Wheat price up 4% at Rampur mandi").isRead(false).build());
    }
}
