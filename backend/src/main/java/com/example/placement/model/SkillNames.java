package com.example.placement.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** Keeps skill names in one column, separated by commas. The names themselves never contain a comma. */
@Converter
public class SkillNames implements AttributeConverter<List<String>, String> {

    @Override
    public String convertToDatabaseColumn(List<String> names) {
        return names == null || names.isEmpty() ? null : String.join(",", names);
    }

    @Override
    public List<String> convertToEntityAttribute(String column) {
        return column == null || column.isBlank() ? List.of() : List.of(column.split(","));
    }
}
