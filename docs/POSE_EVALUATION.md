# Pose evaluation

The web and native counters use MediaPipe 3D landmarks for angles, projected landmark visibility for side selection and the horizontal plane to distinguish floor exercises from standing. The 2D fallback has limited depth information. Keep the phone upright, frame the whole body and avoid blocking the working joints.

Synthetic tests rotate the athlete in 15° steps, check both sides and cover mirroring, camera rotation, missing confidence and degenerate joints. These checks use known coordinates. They cannot establish how accurately a single camera estimates depth. On each device test front, back, both profiles and oblique views separately, including a change of direction between sets.

Record ground truth from consenting adults separately from ordinary app use. Compare independently annotated repetitions and plank seconds with counter output. Include full and partial range, interrupted frames, backlighting, different clothing, occlusion, camera angle, body proportions and accessible variants. Report absolute error, false accepts and rejects, p50 and p95 latency, dropped frames, battery drain and temperature by device. Test at least one physical iPhone and Android phone, including permission denial and app backgrounding. Only synthetic tests and browser startup have run.
