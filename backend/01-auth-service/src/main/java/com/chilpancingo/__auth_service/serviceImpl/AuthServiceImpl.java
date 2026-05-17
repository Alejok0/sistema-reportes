package com.chilpancingo.__auth_service.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.chilpancingo.__auth_service.dto.LoginRequest;
import com.chilpancingo.__auth_service.dto.LoginResponse;
import com.chilpancingo.__auth_service.entity.Usuario;
import com.chilpancingo.__auth_service.repository.UsuarioRepository;
import com.chilpancingo.__auth_service.security.JwtService;
import com.chilpancingo.__auth_service.service.AuthService;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private JwtService jwtService;

    @Override
    public LoginResponse login(LoginRequest request) {

        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!usuario.getContrasena().equals(request.getPassword())) {
            throw new RuntimeException("Contraseña incorrecta");
        }

        if (usuario.getEstado() != null && !usuario.getEstado()) {
            throw new RuntimeException("Usuario inactivo");
        }

        String rol = normalizarRol(usuario.getRol().getRol());

        String token = jwtService.generarToken(usuario.getEmail(), rol);

        return new LoginResponse(
                token,
                usuario.getId(),
                usuario.getNombre(),
                usuario.getEmail(),
                rol
        );
    }
    
    private String normalizarRol(String rol) {
        if (rol == null) return "ROLE_CIUDADANO";

        String r = rol.trim().toLowerCase();

        return switch (r) {
            case "administrador" -> "ROLE_ADMINISTRADOR";
            case "empleado-verificador" -> "ROLE_VERIFICADOR";
            case "empleado-responsable" -> "ROLE_RESPONSABLE";
            case "ciudadano" -> "ROLE_CIUDADANO";
            default -> "ROLE_CIUDADANO";
        };
    }
}