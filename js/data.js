/* Contenido del portfolio. Todo sale de los README de github.com/carlosdt1996. */
window.PORTFOLIO = {
  github: "https://github.com/carlosdt1996",

  projects: [
    {
      id: "ruste",
      title: "RustE",
      kind: ["engine"],
      year: "2026",
      tagline: "Un motor de juego en Rust que una IA puede usar sin pantalla.",
      stack: ["Rust", "WGSL", "Lua", "ECS"],
      repo: null,
      demo: "ruste",
      demoHint: "Esquiva los bloques con ← → o A D. Es el juego «dodge» que trae el motor.",
      body: [
        "Motor para Windows, macOS y Linux con la arquitectura preparada para consolas. Corre sin ventana, guarda capturas, reproduce guiones de entrada y vuelca el mundo a JSON, así que cada cambio se puede comprobar sin nadie mirando.",
        "Está dividido en crates pequeños con un README cada uno para que un agente cargue solo el contexto que necesita. Los juegos son proyectos Lua que ejecuta un player precompilado: no hay que compilar para iterar.",
        "Incluye PBR, sombras, cambio entre rasterizado y ray tracing, cuerpos rígidos, pathfinding A*, un editor con terminal de Claude Code embebido y recarga en caliente de todo."
      ],
      facts: [["Commits", "43"], ["Juegos de ejemplo", "7"], ["Licencia", "MIT"]],
      code: `App::new()
  .add_startup_system(|world| {
    world.spawn((Transform2d::default(),
      Sprite::new(Vec2::splat(48.0), Color::WHITE), Player));
  })
  .add_system(|world| {
    let dir = world.resource::<Input>().wasd_or_arrows();
    let dt  = world.resource::<Time>().delta_secs();
    world.for_each2_mut::<Transform2d, Player>(
      |_, t, _| t.translation += dir * 400.0 * dt);
  })
  .run()`
    },
    {
      id: "ocean",
      title: "Ocean",
      kind: ["game", "engine"],
      year: "2026",
      tagline: "Navegar en lancha por un archipiélago con tormentas, sobre RustE.",
      stack: ["Lua", "RustE", "FFT", "Python"],
      repo: null,
      demo: "webgpu",
      // RustE compilado a WebAssembly (tools/ruste_web_player/build.sh ../RustE-Ocean games/ocean)
      play: "games/ocean/index.html?title=Ocean&v=2",
      demoHint: "Es el juego real: RustE compilado a WebAssembly y dibujado con WebGPU, en tu navegador. Al pulsar Play descarga unos 85 MB. W y S dan potencia, A y D el timón, Q y E giran la cámara; M abre el mapa y F2 muestra las ayudas.",
      body: [
        "Un mar espectral detallado con veintiuna regiones de terreno en un dominio de 10,8 km: un volcán con lago de lava, un atolón, una selva, farallones y una isla de origen con puerto, pueblo y un faro al que se puede subir.",
        "El barco flota sobre las mismas olas que dibuja el renderizador. Hay tormentas, huracanes, trombas y remolinos, espuma en la estela, rompientes calculadas por isla con fast marching y un pecio con un cofre bajo el agua.",
        "Es un repositorio solo de juego: scripts, datos y assets. El motor que lo ejecuta es RustE."
      ],
      facts: [["Commits", "34"], ["Islas", "21"], ["Duración del día", "10 min"]]
    },
    {
      id: "granrobo",
      title: "Gran Robo Barcelona",
      kind: ["game", "web"],
      year: "2026",
      tagline: "Conducción arcade synthwave por l'Eixample, generado con OpenStreetMap.",
      stack: ["TypeScript", "Canvas", "Python", "Overture Maps"],
      repo: "https://github.com/carlosdt1996/GranRoboBarcelona",
      demo: "game",
      play: "games/granrobo/index.html?muted",
      demoHint: "Es el juego completo. Pulsa dentro para empezar: ↑ ↓ acelerar y frenar, ← → girar, Espacio derrape, R volver a la calzada, M activa el sonido, que empieza apagado. En el móvil, en horizontal.",
      body: [
        "Juego web y móvil con la cámara tras el coche, atardecer synthwave y pixel art. La ciudad es real: edificios, calles, parques y árboles de OpenStreetMap, recortados y proyectados a metros con un pipeline en Python.",
        "El tráfico circula sobre el grafo viario y respeta los sentidos únicos. Las aceras de panot, los pasos de cebra y los chaflanes se dibujan por trozos en Canvas, con un postproceso de baja resolución y tramado.",
        "En el móvil hay volante a la izquierda y gas, freno y derrape a la derecha. También funciona con mando."
      ],
      facts: [["Zona", "l'Eixample"], ["Datos", "OSM vía Overture"], ["Plataformas", "Web y móvil"]]
    },
    {
      id: "gallaecia",
      title: "Gallaecia",
      kind: ["web"],
      year: "2026",
      tagline: "SaaS multiempresa para administradores de fincas en España.",
      stack: ["TypeScript", "PostgreSQL RLS", "Prisma", "Docker"],
      repo: null,
      demo: "rls",
      demoHint: "Cambia de empresa y ejecuta la consulta. Luego prueba a olvidar el tenant.",
      body: [
        "Plataforma para gestionar comunidades de propietarios, dockerizada desde el primer día y pensada para desplegarse en AWS sin rediseño. Cada empresa tiene su subdominio y su página pública.",
        "La decisión central es el aislamiento entre empresas. No depende de que cada consulta se acuerde de filtrar: lo impone PostgreSQL con Row Level Security en modo FORCE, un rol de aplicación sin BYPASSRLS y un token firmado por empresa.",
        "Si nadie fija el tenant, la consulta devuelve cero filas. Un olvido nunca filtra datos de otra empresa. También hay segundo factor obligatorio en producción para los roles administrativos."
      ],
      facts: [["Commits", "942"], ["Barreras de aislamiento", "3"], ["Despliegue", "AWS"]]
    },
    {
      id: "consolas",
      title: "Consolas",
      kind: ["native", "engine"],
      year: "2026",
      tagline: "Un reproductor de capturadora para jugar a través de ella, no solo grabar.",
      stack: ["C#", "Direct3D 11", "HLSL", "Media Foundation"],
      repo: null,
      demo: "latency",
      demoHint: "Activa y desactiva cada decisión para ver cuántos fotogramas de retraso añade.",
      body: [
        "Reproductor de baja latencia para Windows con HDR10 real y un modo solo sonido para el Stream Deck. Cada eslabón está elegido para no añadir fotogramas: cero copias, YUV decodificado en el pixel shader, fotogramas viejos descartados y presentación con tearing permitido.",
        "La capturadora no revela la señal de entrada, así que Consolas la deduce: cuenta fotogramas nuevos comparando una firma de luma para saber la frecuencia real y reconoce la pantalla de error de resolución porque nunca cambia.",
        "También midió que la Elgato 4K S convierte HDR a SDR por dentro: el percentil 99,9 de luma cae en el código 942, que en PQ serían 10.000 nits."
      ],
      facts: [["Probado con", "Elgato 4K S"], ["Cola de presentación", "1 fotograma"], ["HDR", "PQ / BT.2020"]]
    },
    {
      id: "socialaddict",
      title: "SocialAddict",
      kind: ["native"],
      year: "2026",
      tagline: "Ocho servicios de vídeo, música y redes en la barra de menús del Mac.",
      stack: ["Swift", "AppKit", "WebKit", "WireGuard"],
      repo: null,
      demo: "menubar",
      demoHint: "Pasa el ratón por el icono de la barra y usa los controles de cada tarjeta.",
      body: [
        "App nativa sin icono en el Dock que integra YouTube Music, YouTube, X, Twitch, Kick, Spotify, Reddit e Instagram, cada uno en su ventana translúcida con Liquid Glass y su atajo global.",
        "Al pasar por la barra de menús aparece un panel con una tarjeta por cada fuente que suena. Al empezar una, se pausa la otra. Dos apps se pueden anclar lado a lado con un divisor que recuerda su posición.",
        "Puede enrutar solo su propio tráfico por un túnel WireGuard en espacio de usuario, sin VPN de sistema, con la configuración guardada en el Llavero."
      ],
      facts: [["Commits", "79"], ["Servicios", "8"], ["Requiere", "macOS 14+"]]
    }
  ],

  engines: [
    { year: "2021", name: "DarkEngine", api: "Vulkan", note: "Motor gráfico en Vulkan, de código abierto." },
    { year: "2021", name: "AGCP Project", api: "C++ / HLSL", note: "Proyecto de programación gráfica en Sheffield Hallam." },
    { year: "2022", name: "KlausEngine", api: "DirectX 12", note: "Motor DX12 para un proyecto de Sheffield Hallam." },
    { year: "2022", name: "DX12 Raytracing", api: "DXR", note: "Trazado de rayos por hardware con DirectX Raytracing." },
    { year: "2026", name: "RustE", api: "Rust / WGSL", note: "Motor multiplataforma verificable por IA, con juegos en Lua." }
  ],

  others: [
    { name: "Action RPG Incremental", what: "Juego isométrico en Godot 4.6 con Jolt y un pipeline que rigea y anima al jugador con UniRig y AI4Animation.", stack: "GDScript, Python" },
    { name: "ProjectIncremental ARPG", what: "Roguelite estilo Diablo en consola, con núcleo SOLID listo para portar a Unity o Godot.", stack: "C#, .NET 8" },
    { name: "Karaoke", what: "Servidor de karaoke con emparejamiento por QR e inferencia local con ONNX.", stack: "TypeScript, Express" },
    { name: "GC Game Launcher", what: "Lanzador de juegos con integración con Steam, portadas de SteamGridDB y soporte de mando.", stack: "Electron, JavaScript", repo: "https://github.com/carlosdt1996/gclauncher" },
    { name: "PlanMyWedding", what: "App local-first para wedding planners.", stack: "Flutter" }
  ]
};
