package com.chilpancingo.__ubicacion_service.serviceImpl;

import com.chilpancingo.__ubicacion_service.dto.*;
import com.chilpancingo.__ubicacion_service.entity.Ubicacion;
import com.chilpancingo.__ubicacion_service.mapper.UbicacionMapper;
import com.chilpancingo.__ubicacion_service.repository.UbicacionRepository;
import com.chilpancingo.__ubicacion_service.service.UbicacionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UbicacionServiceImpl implements UbicacionService {

    @Autowired
    private UbicacionRepository ubicacionRepository;

    @Override
    public UbicacionResponse crear(UbicacionRequest request) {
        return UbicacionMapper.toResponse(
                ubicacionRepository.save(UbicacionMapper.toEntity(request))
        );
    }

    @Override
    public List<UbicacionResponse> listar() {
        return ubicacionRepository.findAll()
                .stream()
                .map(UbicacionMapper::toResponse)
                .toList();
    }

    @Override
    public UbicacionResponse obtener(Long id) {
        Ubicacion u = ubicacionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No encontrado"));
        return UbicacionMapper.toResponse(u);
    }

    @Override
    public List<UbicacionResponse> buscarPorColonia(String colonia) {
        return ubicacionRepository.findByColonia(colonia)
                .stream()
                .map(UbicacionMapper::toResponse)
                .toList();
    }

    @Override
    public UbicacionResponse actualizar(Long id, UbicacionRequest request) {

        Ubicacion u = ubicacionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No encontrado"));

        UbicacionMapper.updateEntity(u, request);

        return UbicacionMapper.toResponse(ubicacionRepository.save(u));
    }

    @Override
    public void eliminar(Long id) {
        ubicacionRepository.deleteById(id);
    }
}