package com.chilpancingo.__auth_service.service;

import com.chilpancingo.__auth_service.dto.UsuarioRequest;
import com.chilpancingo.__auth_service.dto.UsuarioResponse;

import java.util.List;

public interface UsuarioService {

    UsuarioResponse crear(UsuarioRequest request);

    List<UsuarioResponse> listar();

    UsuarioResponse obtenerPorId(Long id);

    UsuarioResponse actualizar(Long id, UsuarioRequest request);

    void eliminar(Long id);
}