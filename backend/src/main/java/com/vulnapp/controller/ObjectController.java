package com.vulnapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.*;
import java.util.Base64;

@RestController
@RequestMapping("/api/object")
public class ObjectController {

    // VULN: Insecure Deserialization (A08:2021)
    // Accepts base64-encoded serialized Java objects and deserializes them
    // Combined with commons-collections 3.2.1 gadget chain → RCE possible
    // Exploit: serialize a malicious CommonsCollections payload with ysoserial
    // java -jar ysoserial.jar CommonsCollections1 "touch /tmp/pwned" | base64
    @PostMapping("/deserialize")
    public ResponseEntity<String> deserialize(@RequestBody String base64Data) {
        try {
            byte[] data = Base64.getDecoder().decode(base64Data);
            ByteArrayInputStream bis = new ByteArrayInputStream(data);

            // VULN: ObjectInputStream with no validation — arbitrary deserialization
            ObjectInputStream ois = new ObjectInputStream(bis);
            Object obj = ois.readObject();
            ois.close();

            return ResponseEntity.ok("Deserialized object type: " + obj.getClass().getName()
                    + "\ntoString: " + obj.toString());
        } catch (Exception e) {
            // VULN: Stack trace returned to client
            StringWriter sw = new StringWriter();
            e.printStackTrace(new PrintWriter(sw));
            return ResponseEntity.badRequest().body("Error: " + sw);
        }
    }

    // VULN: Serializes any object and returns it (data exfiltration helper)
    @GetMapping("/serialize")
    public ResponseEntity<String> serialize(@RequestParam String data) {
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            ObjectOutputStream oos = new ObjectOutputStream(bos);
            oos.writeObject(data);
            oos.close();
            return ResponseEntity.ok(Base64.getEncoder().encodeToString(bos.toByteArray()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }
}
