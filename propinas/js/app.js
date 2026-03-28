let cliente = {
    mesa: '',
    hora: '',
    pedido: []
};

const categorias = {
    1: 'Comida',
    2: 'Bebidas',
    3: 'Postres'
};

const btnGuardarCliente = document.querySelector('#guardar-cliente');
btnGuardarCliente.addEventListener('click', guardarCliente);

function guardarCliente() {
    const mesa = document.querySelector('#mesa').value;
    const hora = document.querySelector('#hora').value;
    // revisar si hay campos vacios
    const camposVacios = [ mesa, hora ].some( (campo) => campo === '');
    if(camposVacios) {
        // verificar alerta
        const existeAlerta = document.querySelector('.invalid-feedback');
        if(!existeAlerta) {
            const alerta = document.createElement('DIV');
            alerta.classList.add('invalid-feedback', 'd-block', 'text-center');
            alerta.textContent = 'Todos los campos son obligatorios';
            document.querySelector('.modal-body form').appendChild(alerta);
            setTimeout(() => {
                alerta.remove();
            }, 3000);
        };
        return;
    }
    // asignar datos del formulario a cliente
    cliente = { ...cliente, mesa, hora }
    // ocultar modal
    const modalFormulario = document.querySelector('#formulario');
    const modalBootstrap = bootstrap.Modal.getInstance(modalFormulario);
    modalBootstrap.hide();
    // mostrar las secciones
    mostrarSecciones();
    // obtener platillos de la api de json-server
    obtenerPlatillos();
};

function mostrarSecciones() {
    const seccionesOcultas = document.querySelectorAll('.d-none');
    seccionesOcultas.forEach( (seccion) => {
        seccion.classList.remove('d-none');
    });
};

function obtenerPlatillos() {
    const url = 'http://localhost:3000/platillos'; // <--- DB.json (Tu base de datos)
    fetch(url)
        .then( (respuesta) => {
            return respuesta.json();
        })
        .then( (resultado) => {
            mostrarPlatillos(resultado);
        })
        .catch( (error) => {
            console.log(error);
        });
};

function mostrarPlatillos(platillos) {
    const contenido = document.querySelector('#platillos .contenido');

    platillos.forEach( (platillo) => {
        const row = document.createElement('DIV');
        row.classList.add('row', 'py-3', 'border-top');
        
        const nombre = document.createElement('DIV');
        nombre.classList.add('col-md-4');
        nombre.textContent = platillo.nombre;

        const precio = document.createElement('DIV');
        precio.classList.add('col-md-3', 'fw-bold');
        precio.textContent = `$ ${platillo.precio}`;

        const categoria = document.createElement('DIV');
        categoria.classList.add('col-md-3');
        categoria.textContent = categorias[platillo.categoria];

        const inputCantidad = document.createElement('INPUT');
        inputCantidad.type = 'number';
        inputCantidad.min = 0;
        inputCantidad.max = 99;
        inputCantidad.value = 0;
        inputCantidad.id = `producto-${platillo.id}`;
        inputCantidad.classList.add('form-control');
        // detecta la cantidad y platillo que se esta agregando:
        inputCantidad.onchange = () => {
            const cantidad = parseInt(inputCantidad.value);
            agregarPlatillo({...platillo, cantidad});
        };

        const agregar = document.createElement('DIV');
        agregar.classList.add('col-md-2');
        agregar.appendChild(inputCantidad);

        row.appendChild(nombre);
        row.appendChild(precio);
        row.appendChild(categoria);
        row.appendChild(agregar);

        contenido.appendChild(row);
    });
};

function agregarPlatillo(producto) {
    // extraer el pedido actual
    let { pedido } = cliente;
    // revisa si la cantidad es mayor a 0
    if(producto.cantidad > 0) {
        // comprueba si el producto ya existe en el array
        if(pedido.some( (articulo) => {
            return articulo.id === producto.id
        })) {
            // el articulo si existe en el array, actualiamos la cantidad
            const pedidoActualizado = pedido.map( (articulo) => {
                if(articulo.id === producto.id) {
                    articulo.cantidad = producto.cantidad;
                }
                return articulo;
            });
            // se asigna el nuevo array a cliente.pedido
            cliente.pedido = [...pedidoActualizado];
        } else {
            // el articulo no existe lo agregamos al array
            cliente.pedido = [...pedido, producto];
        }
    } else {
        // eliminar elementos cuando la cantidad es 0
        const resultado = pedido.filter( (articulo) => {
            return articulo.id !== producto.id;
        })
        cliente.pedido = [...resultado];
    }
    // limpiar el HTML previo
    limpiarHTML();

    if(cliente.pedido.length) {
        // mostrar el resumen
        actualizarResumen();
    } else {
        mensajePedidoVacio();
    };
};

function actualizarResumen() {
    const contenido = document.querySelector('#resumen .contenido');

    const resumen = document.createElement('DIV');
    resumen.classList.add('col-md-6', 'card', 'py-2', 'px-3', 'shadow');

    // informacion de la mesa
    const mesa = document.createElement('P');
    mesa.textContent = 'Mesa: ';
    mesa.classList.add('fw-bold');

    const mesaSpan = document.createElement('SPAN');
    mesaSpan.textContent = cliente.mesa;
    mesaSpan.classList.add('fw-normal');

    // informacion de la hora
    const hora = document.createElement('P');
    hora.textContent = 'Hora: ';
    hora.classList.add('fw-bold');

    const horaSpan = document.createElement('SPAN');
    horaSpan.textContent = cliente.hora;
    horaSpan.classList.add('fw-normal');

    // agregar a los elementos padres
    mesa.appendChild(mesaSpan);
    hora.appendChild(horaSpan);

    // titulo de la seccion
    const heading = document.createElement('H3');
    heading.textContent = 'Platillos Consumidos';
    heading.classList.add('my-4', 'text-center');

    // iterar sobre el array de pedido
    const grupo = document.createElement('UL');
    grupo.classList.add('list-group');

    const { pedido } = cliente;
    pedido.forEach( (articulo) => {
        const { nombre, cantidad, precio, id} = articulo;

        const lista = document.createElement('LI');
        lista.classList.add('list-group-item');

        const nombreElement = document.createElement('H4');
        nombreElement.classList.add('my-4');
        nombreElement.textContent = nombre;

        const cantidadElement = document.createElement('P');
        cantidadElement.classList.add('fw-bold');
        cantidadElement.textContent = 'Cantidad: ';

        const cantidadValor = document.createElement('SPAN');
        cantidadValor.classList.add('fw-normal');
        cantidadValor.textContent = cantidad;

        const precioElement = document.createElement('P');
        precioElement.classList.add('fw-bold');
        precioElement.textContent = 'Precio: ';

        const precioValor = document.createElement('SPAN');
        precioValor.classList.add('fw-normal');
        precioValor.textContent = `$ ${precio}`;

        const subtotalElement = document.createElement('P');
        subtotalElement.classList.add('fw-bold');
        subtotalElement.textContent = 'Subtotal: ';

        const btneliminar = document.createElement('BUTTON');
        btneliminar.classList.add('btn', 'btn-danger');
        btneliminar.textContent = 'Eliminar del Pedido';
        btneliminar.onclick = function() {
            eliminarProducto(id);
        };

        const subtotalValor = document.createElement('SPAN');
        subtotalValor.classList.add('fw-normal');
        subtotalValor.textContent = calcularSubtotal(precio, cantidad);

        // agregar valores a sus contenedores
        cantidadElement.appendChild(cantidadValor);
        precioElement.appendChild(precioValor);
        subtotalElement.appendChild(subtotalValor);

        // agergar elementos al LI
        lista.appendChild(nombreElement);
        lista.appendChild(cantidadElement);
        lista.appendChild(precioElement)
        lista.appendChild(subtotalElement);
        lista.appendChild(btneliminar);

        // agregar lista al grupo principal
        grupo.appendChild(lista);
    });

    // agregar al contenido
    resumen.appendChild(heading);
    resumen.appendChild(mesa);
    resumen.appendChild(hora);
    resumen.appendChild(grupo);

    contenido.appendChild(resumen);

    // mostrar formulario de propinas
    formularioPropinas();
};

function limpiarHTML() {
    const contenido = document.querySelector('#resumen .contenido');
    while(contenido.firstChild) {
        contenido.removeChild(contenido.firstChild);
    }
};

function calcularSubtotal(precio, cantidad) {
    return `$ ${precio * cantidad}`;
};

function eliminarProducto(id) {
    const { pedido } = cliente;
    const resultado = pedido.filter( (articulo) => {
        return articulo.id !== id;
    })
    cliente.pedido = [...resultado];

    limpiarHTML();

    if(cliente.pedido.length) {
        actualizarResumen();
    } else {
        mensajePedidoVacio();
    }

    // regresar la cantidad a 0 en el formulario
    const productoEliminado = `#producto-${id}`;
    const inputEliminado = document.querySelector(productoEliminado);
    inputEliminado.value = 0;
};

function mensajePedidoVacio() {
    const contenido = document.querySelector('#resumen .contenido');

    const texto = document.createElement('P');
    texto.classList.add('text-center');
    texto.textContent = 'Añade los elementos del pedido';

    contenido.appendChild(texto);
};

function formularioPropinas() {
    const contenido = document.querySelector('#resumen .contenido');

    const formulario = document.createElement('DIV');
    formulario.classList.add('col-md-6', 'formulario');

    const divFormulario = document.createElement('DIV');
    divFormulario.classList.add('card', 'py-2', 'px-3', 'shadow');

    const heading = document.createElement('H3');
    heading.classList.add('my-4', 'text-center');
    heading.textContent = 'Propina';

    // radio button 0%
    const radio0 = document.createElement('INPUT');
    radio0.type = 'radio';
    radio0.name = 'propina';
    radio0.value = '0';
    radio0.classList.add('form-check-input');
    radio0.onclick = () => calcularPropina();

    const radio0Label = document.createElement('LABEL');
    radio0Label.textContent = 'Ninguna';
    radio0Label.classList.add('form-check-label');

    const radio0Div = document.createElement('DIV');
    radio0Div.classList.add('form-check');

    radio0Div.appendChild(radio0);
    radio0Div.appendChild(radio0Label);

    // radio button 10%
    const radio10 = document.createElement('INPUT');
    radio10.type = 'radio';
    radio10.name = 'propina';
    radio10.value = '10';
    radio10.classList.add('form-check-input');
    radio10.onclick = () => calcularPropina();

    const radio10Label = document.createElement('LABEL');
    radio10Label.textContent = '10%';
    radio10Label.classList.add('form-check-label');

    const radio10Div = document.createElement('DIV');
    radio10Div.classList.add('form-check');

    radio10Div.appendChild(radio10);
    radio10Div.appendChild(radio10Label);

    // radio button 25%
    const radio25 = document.createElement('INPUT');
    radio25.type = 'radio';
    radio25.name = 'propina';
    radio25.value = '25';
    radio25.classList.add('form-check-input');
    radio25.onclick = () => calcularPropina();

    const radio25Label = document.createElement('LABEL');
    radio25Label.textContent = '25%';
    radio25Label.classList.add('form-check-label');

    const radio25Div = document.createElement('DIV');
    radio25Div.classList.add('form-check');

    radio25Div.appendChild(radio25);
    radio25Div.appendChild(radio25Label);

    // radio button 50%
    const radio50 = document.createElement('INPUT');
    radio50.type = 'radio';
    radio50.name = 'propina';
    radio50.value = '50';
    radio50.classList.add('form-check-input');
    radio50.onclick = () => calcularPropina();

    const radio50Label = document.createElement('LABEL');
    radio50Label.textContent = '50%';
    radio50Label.classList.add('form-check-label');

    const radio50Div = document.createElement('DIV');
    radio50Div.classList.add('form-check');

    radio50Div.appendChild(radio50);
    radio50Div.appendChild(radio50Label);

    // agregar al DIV principal
    divFormulario.appendChild(heading);
    divFormulario.appendChild(radio0Div);
    divFormulario.appendChild(radio10Div);
    divFormulario.appendChild(radio25Div);
    divFormulario.appendChild(radio50Div);

    // agregar al formulario
    formulario.appendChild(divFormulario);

    contenido.appendChild(formulario);
};

function calcularPropina() {
    const { pedido } = cliente;
    let subtotal = 0;

    // calcular el subtotal a pagar
    pedido.forEach( (articulo) => {
        subtotal += articulo.cantidad * articulo.precio;
    });

    // seleccionar el radio button con la propina del cliente
    const propinaSeleccionada = document.querySelector('[name="propina"]:checked').value;

    // calcular la propina y el total a pagar         ///// bug en esta funcion OwO \\\\\
    if(propinaSeleccionada === '0') {
        const propina = parseInt('0');
        const total = subtotal + propina;
        mostrarTotalHTML(subtotal, total, propina);
    } else {
        const propina = ((subtotal * parseInt(propinaSeleccionada)) / 100);
        const total = subtotal + propina;
        mostrarTotalHTML(subtotal, total, propina);
    };
};

function mostrarTotalHTML(subtotal, total, propina) {
    const divTotales = document.createElement('DIV');
    divTotales.classList.add('total-pagar', 'my-5');

    // subtotal
    const subtotalParrafo = document.createElement('P');
    subtotalParrafo.classList.add('fs-4', 'fw-bold', 'mt-2');
    subtotalParrafo.textContent = 'Subtotal Consumo: ';

    const subtotalSpan = document.createElement('SPAN');
    subtotalSpan.classList.add('fw-normal');
    subtotalSpan.textContent = `$ ${subtotal}`;

    subtotalParrafo.appendChild(subtotalSpan);

    // propina
    const propinaParrafo = document.createElement('P');
    propinaParrafo.classList.add('fs-4', 'fw-bold', 'mt-2');
    propinaParrafo.textContent = 'Propina: ';

    const propinaSpan = document.createElement('SPAN');
    propinaSpan.classList.add('fw-normal');
    propinaSpan.textContent = `$ ${propina}`;

    propinaParrafo.appendChild(propinaSpan);

    // total
    const totalParrafo = document.createElement('P');
    totalParrafo.classList.add('fs-4', 'fw-bold', 'mt-2');
    totalParrafo.textContent = 'Total a Pagar: ';

    const totalSpan = document.querySelector('SPAN');
    totalSpan.classList.add('fw-normal');
    totalSpan.textContent = `$ ${total}`;

    totalParrafo.appendChild(totalSpan);

    // eliminar el ultimo resultado
    const totalPagarDiv = document.querySelector('.total-pagar');
    if(totalPagarDiv) {
        totalPagarDiv.remove();
    };

    // agregar a divTotales OwO
    divTotales.appendChild(subtotalParrafo);
    divTotales.appendChild(propinaParrafo);
    divTotales.appendChild(totalParrafo);

    const formulario = document.querySelector('.formulario > div');
    formulario.appendChild(divTotales);
};