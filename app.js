// ⚠️ CONSERVA TU URL REAL DE RENDER AQUÍ
const API_URL = "https://multimedia-backend-hlq7.onrender.com/api/multimedia";

// Variables globales para controlar el estado de edición
let modoEdicion = false;
let idElementoAEditar = null;

// READ: Obtener los elementos multimedia y dibujarlos
async function obtenerGaleria() {
  try {
    const res = await fetch(API_URL);
    const elementos = await res.json();
    
    const galeria = document.getElementById("galeria");
    galeria.innerHTML = ""; 
    
    elementos.forEach(item => {
      const listaTags = item.tags.map(t => `
        <span class="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded-full font-semibold tag-item">#${t.trim()}</span>
      `).join(" ");

      // Convertimos el array de tags de nuevo a texto separado por comas para poder pasarlo limpiamente por el botón
      const tagsString = item.tags.join(", ");

      galeria.innerHTML += `
        <div class="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col justify-between card-multimedia">
          <div>
            <img src="${item.imagenUrl}" alt="${item.titulo}" class="w-full h-44 object-cover">
            <div class="p-4 space-y-2">
              <h4 class="text-lg font-bold text-gray-800 element-title">${item.titulo}</h4>
              <p class="text-gray-600 text-xs line-clamp-2">${item.descripcion || 'Sin descripción disponible.'}</p>
              <audio controls src="${item.audioUrl}" class="w-full pt-2 text-xs"></audio>
            </div>
          </div>
          
          <div class="p-4 bg-gray-50 border-t border-gray-100 space-y-2">
            <div class="flex flex-wrap gap-1.5 mb-2">
              ${listaTags}
            </div>
            
            <div class="grid grid-cols-2 gap-2">
              <button onclick="prepararEdicion('${item._id}', \`${item.titulo}\`, \`${item.descripcion || ''}\`, '${item.imagenUrl}', '${item.audioUrl}', \`${tagsString}\`)" class="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-bold py-1.5 px-3 rounded-lg text-xs transition border border-yellow-200">
                ✏️ Editar
              </button>
              
              <button onclick="eliminarElemento('${item._id}')" class="bg-red-50 hover:bg-red-100 text-red-600 font-bold py-1.5 px-3 rounded-lg text-xs transition border border-red-200">
                🗑️ Eliminar
              </button>
            </div>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error("Error al cargar la galería:", err);
  }
}

// Función para subir los datos de la tarjeta seleccionada al formulario principal
function prepararEdicion(id, titulo, descripcion, imagenUrl, audioUrl, tags) {
  document.getElementById("titulo").value = titulo;
  document.getElementById("descripcion").value = descripcion;
  document.getElementById("imagenUrl").value = imagenUrl;
  document.getElementById("audioUrl").value = audioUrl;
  document.getElementById("tags").value = tags;

  // Cambiar visualmente el botón del formulario
  const botonForm = document.querySelector("#formMultimedia button");
  if (botonForm) {
    botonForm.innerText = "💾 Actualizar en la Nube";
    botonForm.classList.replace("bg-blue-600", "bg-yellow-600");
    botonForm.classList.replace("hover:bg-blue-700", "hover:bg-yellow-700");
  }

  modoEdicion = true;
  idElementoAEditar = id;
  
  // Hacer scroll automático hacia el formulario en celulares
  document.getElementById("formMultimedia").scrollIntoView({ behavior: 'smooth' });
}

// CREATE / UPDATE: Escuchar el formulario y decidir si hace POST o PUT
document.getElementById("formMultimedia").addEventListener("submit", async (e) => {
  e.preventDefault();

  const tagsTexto = document.getElementById("tags").value;
  const tagsArray = tagsTexto ? tagsTexto.split(",").map(t => t.trim()).filter(t => t !== "") : [];

  const datosElemento = {
    titulo: document.getElementById("titulo").value,
    descripcion: document.getElementById("descripcion").value,
    imagenUrl: document.getElementById("imagenUrl").value,
    audioUrl: document.getElementById("audioUrl").value,
    tags: tagsArray
  };

  try {
    let res;

    if (modoEdicion) {
      // Envía petición PUT si estamos editando
      res = await fetch(`${API_URL}/${idElementoAEditar}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosElemento)
      });

      // Resetear el estado del formulario de vuelta a la normalidad
      modoEdicion = false;
      idElementoAEditar = null;
      const botonForm = document.querySelector("#formMultimedia button");
      if (botonForm) {
        botonForm.innerText = "🚀 Guardar en la Nube";
        botonForm.classList.replace("bg-yellow-600", "bg-blue-600");
        botonForm.classList.replace("hover:bg-yellow-700", "hover:bg-blue-700");
      }

    } else {
      // Envía petición POST normal si es un elemento nuevo
      res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosElemento)
      });
    }

    if (res.ok) {
      document.getElementById("formMultimedia").reset();
      obtenerGaleria(); // Recargar tarjetas instantáneamente
    }
  } catch (err) {
    console.error("Error al procesar el elemento multimedia:", err);
  }
});

// DELETE: Eliminar un documento por su ID
async function eliminarElemento(id) {
  const confirmar = confirm("¿Estás seguro de que deseas eliminar este elemento?");
  if (!confirmar) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (res.ok) obtenerGaleria();
  } catch (err) {
    console.error("Error al eliminar el archivo multimedia:", err);
  }
}

// BUSCADOR INTELIGENTE
function filtrarGaleria() {
  const textoBusqueda = document.getElementById("buscador").value.toLowerCase();
  const tarjetas = document.querySelectorAll(".card-multimedia");

  tarjetas.forEach(card => {
    const titulo = card.querySelector(".element-title").innerText.toLowerCase();
    const etiquetas = Array.from(card.querySelectorAll(".tag-item"))
                           .map(tag => tag.innerText.toLowerCase())
                           .join(" ");

    if (titulo.includes(textoBusqueda) || etiquetas.includes(textoBusqueda)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

obtenerGaleria();