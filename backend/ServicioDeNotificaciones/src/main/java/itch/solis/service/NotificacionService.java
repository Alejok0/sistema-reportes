package itch.solis.service;

import java.util.List;

import itch.solis.dto.NotificacionRequest;
import itch.solis.dto.NotificacionResponse;

public interface NotificacionService {

    NotificacionResponse crear(NotificacionRequest request);

    List<NotificacionResponse> listar();

    List<NotificacionResponse> listarPorUsuario(Long usuarioId);

    List<NotificacionResponse> listarNoLeidasPorUsuario(Long usuarioId);

    List<NotificacionResponse> listarPorReporte(Long reporteId);

    List<NotificacionResponse> listarPorIncidencia(Long incidenciaId);

    NotificacionResponse marcarComoLeida(Long id);

    void eliminar(Long id);
}