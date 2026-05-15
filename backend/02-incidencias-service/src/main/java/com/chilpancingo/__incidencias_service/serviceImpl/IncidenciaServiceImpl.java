package com.chilpancingo.__incidencias_service.serviceImpl;

import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.Incidencia;
import com.chilpancingo.__incidencias_service.mapper.*;
import com.chilpancingo.__incidencias_service.repository.IncidenciaRepository;
import com.chilpancingo.__incidencias_service.service.IncidenciaService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IncidenciaServiceImpl implements IncidenciaService {

    @Autowired
    private IncidenciaRepository incidenciaRepository;

    @Override
    public IncidenciaResponse crear(IncidenciaRequest request) {

        Incidencia incidencia = IncidenciaMapper.toEntity(request);

        return IncidenciaMapper.toResponse(
                incidenciaRepository.save(incidencia)
        );
    }

    @Override
    public List<IncidenciaResponse> listar() {
        return incidenciaRepository.findAll()
                .stream()
                .map(IncidenciaMapper::toResponse)
                .toList();
    }

    @Override
    public IncidenciaResponse obtener(Long id) {

        Incidencia incidencia = incidenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

        return IncidenciaMapper.toResponse(incidencia);
    }

    @Override
    public IncidenciaResponse actualizar(Long id, IncidenciaRequest request) {

        Incidencia incidencia = incidenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

        IncidenciaMapper.updateEntity(incidencia, request);

        return IncidenciaMapper.toResponse(
                incidenciaRepository.save(incidencia)
        );
    }

    @Override
    public void eliminar(Long id) {
        incidenciaRepository.deleteById(id);
    }
}