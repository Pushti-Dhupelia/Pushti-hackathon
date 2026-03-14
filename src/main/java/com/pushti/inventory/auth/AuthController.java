package com.pushti.inventory.auth;

import com.pushti.inventory.auth.dto.*;
import com.pushti.inventory.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/signup")
  public ApiResponse<SignupResponse> signup(@Valid @RequestBody SignupRequest req) {
    return ApiResponse.ok(authService.signup(req));
  }

  @PostMapping("/login")
  public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
    return ApiResponse.ok(authService.login(req));
  }

  @PostMapping("/forgot-password")
  public ApiResponse<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
    return ApiResponse.ok(authService.forgotPassword(req));
  }

  @PostMapping("/reset-password")
  public ApiResponse<String> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
    authService.resetPassword(req);
    return ApiResponse.ok("Password reset successful");
  }
}

