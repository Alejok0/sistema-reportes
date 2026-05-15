package com.chilpancingo.__auth_service.mapper;

import com.chilpancingo.__auth_service.dto.UsuarioRequest;
import com.chilpancingo.__auth_service.dto.UsuarioResponse;
import com.chilpancingo.__auth_service.entity.Usuario;
import com.chilpancingo.__auth_service.entity.Rol;

public class UsuarioMapper {

    public static Usuario toEntity(UsuarioRequest dto, Rol rol) {
        Usuario u = new Usuario();
        u.setNombre(dto.getNombre());
        u.setEmail(dto.getEmail());
        u.setContrasena(dto.getContrasena());
        u.setTelefono(dto.getTelefono());
        u.setRol(rol);
        u.setEstado(dto.getEstado());
        return u;
    }

    public static UsuarioResponse toResponse(Usuario u) {
        UsuarioResponse dto = new UsuarioResponse();
        dto.setId(u.getId());
        dto.setNombre(u.getNombre());
        dto.setEmail(u.getEmail());
        dto.setTelefono(u.getTelefono());
        dto.setRol(u.getRol().getRol());
        dto.setFechaRegistro(u.getFechaRegistro());
        dto.setEstado(u.getEstado());
        return dto;
    }

    public static void updateEntity(Usuario u, UsuarioRequest dto, Rol rol) {
        u.setNombre(dto.getNombre());
        u.setEmail(dto.getEmail());
        u.setTelefono(dto.getTelefono());
        u.setContrasena(dto.getContrasena());
        u.setRol(rol);
        u.setEstado(dto.getEstado());
    }
}
