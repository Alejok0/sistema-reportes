package itch.solis.service;

import java.util.List;

import itch.solis.dto.EvidenciaDto;

public interface EvidenciaService {

    List<EvidenciaDto> obtenerTodas();

    EvidenciaDto obtenerPorId(Long id);

    List<EvidenciaDto> obtenerPorIncidenciaId(Long incidenciaId);

    EvidenciaDto guardar(EvidenciaDto dto);

    void eliminar(Long id);
}