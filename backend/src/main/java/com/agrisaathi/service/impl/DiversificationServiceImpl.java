package com.agrisaathi.service.impl;

import com.agrisaathi.dto.DiversificationResponse;
import com.agrisaathi.service.DiversificationService;
import com.agrisaathi.util.DiversificationEngine;
import com.agrisaathi.util.DiversificationEngine.Profile;
import com.agrisaathi.util.DiversificationEngine.Result;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class DiversificationServiceImpl implements DiversificationService {

    @Override
    public List<DiversificationResponse> getOptions(Double landAcres, String incomeBand, String waterLevel,
                                                    String irrigationSource, String state, String district, String soilType) {
        Profile profile = new Profile(landAcres, incomeBand, waterLevel, irrigationSource, state, district, soilType,
                LocalDate.now(ZoneId.of("Asia/Kolkata")));
        return DiversificationEngine.rank(profile).stream().map(DiversificationServiceImpl::toDto).toList();
    }

    private static DiversificationResponse toDto(Result r) {
        var t = r.template();
        String unitsLabel = r.units() + " x " + t.unitLabel();
        String longTerm = null;
        if (r.monthlyCentral() == null) {
            longTerm = t.longTermPerUnit() == null ? null
                    : t.longTermPerUnit() + (r.units() > 1 ? " (x" + r.units() + " acres)" : "");
        }
        return new DiversificationResponse(t.id(), t.type(), r.monthlyCentral(), longTerm, t.icon(), t.notes(),
                r.monthlyMin(), r.monthlyMax(), unitsLabel, r.capital(), r.paybackMonths(),
                r.score(), r.fitLabel(), r.reasons(), r.startAdvice());
    }
}
