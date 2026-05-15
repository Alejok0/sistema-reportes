package itch.solis.service;

import java.util.List;

import itch.solis.dto.NotificacionDto;

public interface NotificacionService {

    List<NotificacionDto> obtenerTodas();

    NotificacionDto obtenerPorId(Long id);

    List<NotificacionDto> obtenerPorUsuarioId(Long usuarioId);

    List<NotificacionDto> obtenerPorUsuarioIdYEstado(Long usuarioId, String estado);

    NotificacionDto guardar(NotificacionDto dto);

    NotificacionDto actualizarEstado(Long id, String estado);

    void eliminar(Long id);
}