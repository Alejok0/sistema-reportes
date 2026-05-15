package itch.solis.mapper;

import itch.solis.dto.EvidenciaDto;
import itch.solis.entity.Evidencia;

public class EvidenciaMapper {

    public static EvidenciaDto mapToDto(Evidencia evidencia) {
        return new EvidenciaDto(
                evidencia.getId(),
                evidencia.getIncidenciaId(),
                evidencia.getUrlImagen(),
                evidencia.getFecha()
        );
    }

    public static Evidencia mapToEntity(EvidenciaDto dto) {
        return new Evidencia(
                dto.getId(),
                dto.getIncidenciaId(),
                dto.getUrlImagen(),
                dto.getFecha()
        );
    }
}