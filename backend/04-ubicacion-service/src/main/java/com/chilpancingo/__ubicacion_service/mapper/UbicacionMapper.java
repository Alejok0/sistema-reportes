package com.chilpancingo.__ubicacion_service.mapper;

import com.chilpancingo.__ubicacion_service.dto.*;
import com.chilpancingo.__ubicacion_service.entity.Ubicacion;

public class UbicacionMapper {

    public static Ubicacion toEntity(UbicacionRequest dto) {
        Ubicacion u = new Ubicacion();
        u.setLatitud(dto.getLatitud());
        u.setLongitud(dto.getLongitud());
        u.setDireccion(dto.getDireccion());
        u.setColonia(dto.getColonia());
        return u;
    }

    public static UbicacionResponse toResponse(Ubicacion u) {
        UbicacionResponse dto = new UbicacionResponse();
        dto.setId(u.getId());
        dto.setLatitud(u.getLatitud());
        dto.setLongitud(u.getLongitud());
        dto.setDireccion(u.getDireccion());
        dto.setColonia(u.getColonia());
        return dto;
    }

    public static void updateEntity(Ubicacion u, UbicacionRequest dto) {
        u.setLatitud(dto.getLatitud());
        u.setLongitud(dto.getLongitud());
        u.setDireccion(dto.getDireccion());
        u.setColonia(dto.getColonia());
    }
}
