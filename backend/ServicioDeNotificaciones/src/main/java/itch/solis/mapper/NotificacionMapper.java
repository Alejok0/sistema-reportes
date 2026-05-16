package itch.solis.mapper;

import itch.solis.dto.NotificacionRequest;
import itch.solis.dto.NotificacionResponse;
import itch.solis.entity.Notificacion;

import java.time.LocalDateTime;

public class NotificacionMapper {

    public static Notificacion toEntity(NotificacionRequest request) {
        Notificacion n = new Notificacion();

        n.setUsuarioId(request.getUsuarioId());
        n.setMensaje(request.getMensaje());
        n.setReporteId(request.getReporteId());
        n.setIncidenciaId(request.getIncidenciaId());
        n.setLeida(false);
        n.setFecha(LocalDateTime.now());

        return n;
    }

    public static NotificacionResponse toResponse(Notificacion n) {
        NotificacionResponse r = new NotificacionResponse();

        r.setId(n.getId());
        r.setUsuarioId(n.getUsuarioId());
        r.setMensaje(n.getMensaje());
        r.setLeida(n.getLeida());
        r.setReporteId(n.getReporteId());
        r.setIncidenciaId(n.getIncidenciaId());
        r.setFecha(n.getFecha());

        return r;
    }
}