package cn.ls0723.alipay;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class ApiController {
  private final Map<String, Map<String, Object>> orders = new ConcurrentHashMap<>();
  @GetMapping("/health") public Map<String, Object> health() { return Map.of("ok", true, "service", "alipay-merchant-java"); }
  public record OrderRequest(BigDecimal amount, String subject) {}
  @PostMapping("/api/orders")
  public ResponseEntity<?> create(@RequestBody OrderRequest input) {
    if (input.amount() == null || input.amount().signum() <= 0 || input.amount().compareTo(new BigDecimal("1000000")) > 0 || input.subject() == null || input.subject().isBlank() || input.subject().length() > 128)
      return ResponseEntity.badRequest().body(Map.of("error", "INVALID_ORDER"));
    String id = UUID.randomUUID().toString();
    Map<String, Object> order = Map.of("id", id, "amount", input.amount(), "subject", input.subject().trim(), "status", "PENDING");
    orders.put(id, order);
    return ResponseEntity.status(HttpStatus.CREATED).body(order);
  }
  @PostMapping("/api/orders/{id}/pay")
  public ResponseEntity<?> pay(@PathVariable String id) {
    if (!orders.containsKey(id)) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "ORDER_NOT_FOUND"));
    return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED).body(Map.of("error", "ALIPAY_PRODUCT_CONTRACT_NOT_CONFIGURED", "message", "Real payment is disabled until the exact merchant-product API and signing requirements are verified."));
  }
  @PostMapping("/api/alipay/notify")
  public ResponseEntity<String> notify() { return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED).body("Notification processing is disabled until signature verification and product-specific fields are implemented."); }
}
