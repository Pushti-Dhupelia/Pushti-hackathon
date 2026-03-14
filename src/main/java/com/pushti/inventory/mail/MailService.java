package com.pushti.inventory.mail;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {
  private final JavaMailSender mailSender;
  private final String from;

  public MailService(JavaMailSender mailSender, @Value("${spring.mail.username:}") String from) {
    this.mailSender = mailSender;
    this.from = from;
  }

  public void sendPasswordResetOtp(String toEmail, String otp, long ttlSeconds) {
    long ttlMinutes = Math.max(1, ttlSeconds / 60);
    SimpleMailMessage msg = new SimpleMailMessage();
    if (from != null && !from.isBlank()) {
      msg.setFrom(from);
    }
    msg.setTo(toEmail);
    msg.setSubject("Password Reset OTP");
    msg.setText("Your OTP is " + otp + ". Valid for " + ttlMinutes + " minutes.");
    mailSender.send(msg);
  }
}

