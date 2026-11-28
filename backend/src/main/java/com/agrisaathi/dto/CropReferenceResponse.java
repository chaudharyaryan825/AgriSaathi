package com.agrisaathi.dto;

/** Reference yield and cost per acre from the app's crop table (planning figures, not live data). */
public record CropReferenceResponse(String name, String emoji, double baseYieldQtlPerAcre, double costPerAcre, double referencePriceQtl) {}
