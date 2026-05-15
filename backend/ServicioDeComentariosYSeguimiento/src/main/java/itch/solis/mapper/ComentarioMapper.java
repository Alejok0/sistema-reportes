package itch.solis.mapper;

import itch.solis.dto.ComentarioDto;
import itch.solis.entity.Comentario;

public class ComentarioMapper {

    public static ComentarioDto mapToDto(Comentario comentario) {
        return new ComentarioDto(
                comentario.getId(),
                comentario.getIncidenciaId(),
                comentario.getUsuarioId(),
                comentario.getMensaje(),
                comentario.getFecha()
        );
    }

    public static Comentario mapToEntity(ComentarioDto dto) {
        return new Comentario(
                dto.getId(),
                dto.getIncidenciaId(),
                dto.getUsuarioId(),
                dto.getMensaje(),
                dto.getFecha()
        );
    }
}