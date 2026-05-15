package com.chilpancingo.__auth_service.serviceImpl;

import com.chilpancingo.__auth_service.entity.Usuario;
import com.chilpancingo.__auth_service.repository.UsuarioRepository;
import com.chilpancingo.__auth_service.service.UsuarioService;

import com.chilpancingo.__auth_service.dto.UsuarioRequest;
import com.chilpancingo.__auth_service.dto.UsuarioResponse;
import com.chilpancingo.__auth_service.entity.Usuario;
import com.chilpancingo.__auth_service.entity.Rol;
import com.chilpancingo.__auth_service.mapper.UsuarioMapper;
import com.chilpancingo.__auth_service.repository.UsuarioRepository;
import com.chilpancingo.__auth_service.repository.RolRepository;
import com.chilpancingo.__auth_service.service.UsuarioService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UsuarioServiceImpl implements UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Override
    public UsuarioResponse crear(UsuarioRequest request) {

        Rol rol = rolRepository.findById(request.getRolId())
                .orElseThrow(() -> new RuntimeException("Rol no encontrado"));

        Usuario usuario = UsuarioMapper.toEntity(request, rol);
        usuario.setFechaRegistro(LocalDateTime.now());
        usuario.setEstado(true);

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll()
                .stream()
                .map(UsuarioMapper::toResponse)
                .toList();
    }

    @Override
    public UsuarioResponse obtenerPorId(Long id) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return UsuarioMapper.toResponse(u);
    }

    @Override
    public UsuarioResponse actualizar(Long id, UsuarioRequest request) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Rol rol = rolRepository.findById(request.getRolId())
                .orElseThrow(() -> new RuntimeException("Rol no encontrado"));

        UsuarioMapper.updateEntity(usuario, request, rol);

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    public void eliminar(Long id) {
        usuarioRepository.deleteById(id);
    }
}