package com.agrisaathi.dto;

public record SeedResponse(
        String crop,
        String variety,
        String note,
        String certificationNo,
        String vendorRef
) {}
