package com.pushti.inventory.auth;

import com.pushti.inventory.auth.dto.*;
import com.pushti.inventory.mail.MailService;
import com.pushti.inventory.domain.model.Role;
import com.pushti.inventory.domain.model.User;
import com.pushti.inventory.domain.repo.RoleRepository;
import com.pushti.inventory.domain.repo.UserRepository;
import com.pushti.inventory.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UserRepository userRepository;
  private final RoleRepository roleRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;
  private final JwtService jwtService;
  private final OtpService otpService;
  private final MailService mailService;

  public AuthService(
      UserRepository userRepository,
      RoleRepository roleRepository,
      PasswordEncoder passwordEncoder,
      AuthenticationManager authenticationManager,
      JwtService jwtService,
      OtpService otpService,
      MailService mailService
  ) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
    this.passwordEncoder = passwordEncoder;
    this.authenticationManager = authenticationManager;
    this.jwtService = jwtService;
    this.otpService = otpService;
    this.mailService = mailService;
  }

  @Transactional
  public SignupResponse signup(SignupRequest req) {
    String email = req.email().toLowerCase().trim();
    if (userRepository.findByEmail(email).isPresent()) {
      throw new IllegalArgumentException("Email already registered");
    }
    Role role = roleRepository.findByRoleNameIgnoreCase("USER")
        .orElseThrow(() -> new IllegalStateException("Default role USER not found"));
    User user = new User();
    user.setEmail(email);
    user.setName(req.fullName().trim());
    user.setPasswordHash(passwordEncoder.encode(req.password()));
    user.setRole(role);
    User saved = userRepository.save(user);
    return new SignupResponse(saved.getId(), saved.getEmail(), saved.getName());
  }

  public AuthResponse login(LoginRequest req) {
    String email = req.email().toLowerCase().trim();
    Authentication auth = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(email, req.password())
    );
    UserDetails userDetails = (UserDetails) auth.getPrincipal();
    String token = jwtService.generateToken(userDetails);
    return new AuthResponse(token);
  }

  @Transactional
  public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest req) {
    String email = req.email().toLowerCase().trim();
    String message = "If the account exists, an OTP has been sent to your email.";

    userRepository.findByEmail(email).ifPresent(user -> {
      String otp = otpService.generateCurrentOtp(email);
      mailService.sendPasswordResetOtp(email, otp, otpService.getTtlSeconds());
    });

    return new ForgotPasswordResponse(message);
  }

  @Transactional
  public void resetPassword(ResetPasswordRequest req) {
    String email = req.email().toLowerCase().trim();
    if (!otpService.isValid(email, req.otp())) {
      throw new IllegalArgumentException("Invalid OTP");
    }

    User user = userRepository.findByEmail(email)
        .orElseThrow(() -> new IllegalArgumentException("Invalid email or OTP"));
    user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
    userRepository.save(user);
  }
}
