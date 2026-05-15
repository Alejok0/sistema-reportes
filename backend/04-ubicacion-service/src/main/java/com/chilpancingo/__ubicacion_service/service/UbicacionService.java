package com.chilpancingo.__ubicacion_service.service;

import com.chilpancingo.__ubicacion_service.dto.*;
import com.chilpancingo.__ubicacion_service.mapper.*;

import java.util.List;

public interface UbicacionService {

    UbicacionResponse crear(UbicacionRequest request);

    List<UbicacionResponse> listar();

    UbicacionResponse obtener(Long id);

    List<UbicacionResponse> buscarPorColonia(String colonia);

    UbicacionResponse actualizar(Long id, UbicacionRequest request);

    void eliminar(Long id);
}