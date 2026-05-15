package itch.solis.mapper;

import itch.solis.dto.NotificacionDto;
import itch.solis.entity.Notificacion;

public class NotificacionMapper {

    public static NotificacionDto mapToDto(Notificacion notificacion) {
        return new NotificacionDto(
                notificacion.getId(),
                notificacion.getUsuarioId(),
                notificacion.getMensaje(),
                notificacion.getFecha(),
                notificacion.getEstado()
        );
    }

    public static Notificacion mapToEntity(NotificacionDto dto) {
        return new Notificacion(
                dto.getId(),
                dto.getUsuarioId(),
                dto.getMensaje(),
                dto.getFecha(),
                dto.getEstado()
        );
    }
}