package itch.solis.service;

import java.util.List;

import itch.solis.dto.ComentarioDto;

public interface ComentarioService {

    List<ComentarioDto> obtenerTodos();

    ComentarioDto obtenerPorId(Long id);

    List<ComentarioDto> obtenerPorIncidenciaId(Long incidenciaId);

    ComentarioDto guardar(ComentarioDto dto);

    void eliminar(Long id);
}