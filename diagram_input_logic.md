# Diagram: "g" Key Input Logic

```mermaid
graph TD
    A["User Presses 'g' Key"] --> B{"Is Text Input Active?"}
    B -- Yes --> C["Standard Behavior: Type 'g'"]
    B -- No --> D["Command Behavior: Toggle Grid Mode"]
    
    style C fill:#d4f1f9,stroke:#0d6d87
    style D fill:#d4fae1,stroke:#0d8745
```
