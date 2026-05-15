package com.chilpancingo.__gestion_service.serviceImpl;


import com.chilpancingo.__gestion_service.dto.*;
import com.chilpancingo.__gestion_service.entity.*;
import com.chilpancingo.__gestion_service.mapper.GestionMapper;
import com.chilpancingo.__gestion_service.repository.*;
import com.chilpancingo.__gestion_service.service.GestionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GestionServiceImpl implements GestionService {

    @Autowired
    private DepartamentoRepository departamentoRepository;

    @Autowired
    private PersonalRepository personalRepository;

    // Departamento
    @Override
    public DepartamentoResponse crearDepartamento(DepartamentoRequest request) {
        return GestionMapper.toResponse(
                departamentoRepository.save(GestionMapper.toEntity(request))
        );
    }

    @Override
    public List<DepartamentoResponse> listarDepartamentos() {
        return departamentoRepository.findAll()
                .stream()
                .map(GestionMapper::toResponse)
                .toList();
    }

    @Override
    public DepartamentoResponse obtenerDepartamento(Long id) {
        Departamento d = departamentoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No encontrado"));
        return GestionMapper.toResponse(d);
    }

    @Override
    public void eliminarDepartamento(Long id) {
        departamentoRepository.deleteById(id);
    }

    // Personal
    @Override
    public PersonalResponse crearPersonal(PersonalRequest request) {
        return GestionMapper.toResponse(
                personalRepository.save(GestionMapper.toEntity(request))
        );
    }

    @Override
    public List<PersonalResponse> listarPersonal() {
        return personalRepository.findAll()
                .stream()
                .map(GestionMapper::toResponse)
                .toList();
    }

    @Override
    public List<PersonalResponse> listarPorDepartamento(Long idDepartamento) {
        return personalRepository.findByIdDepartamento(idDepartamento)
                .stream()
                .map(GestionMapper::toResponse)
                .toList();
    }

    @Override
    public PersonalResponse obtenerPersonal(Long id) {
        Personal p = personalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No encontrado"));
        return GestionMapper.toResponse(p);
    }

    @Override
    public void eliminarPersonal(Long id) {
        personalRepository.deleteById(id);
    }
}
