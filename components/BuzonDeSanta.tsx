'use client';

import { useState } from 'react';

export default function BuzonDeSanta() {
    const [nombre, setNombre] = useState('');
    const [ciudad, setCiudad] = useState('');
    const [carta, setCarta] = useState('');
    const [respuesta, setRespuesta] = useState('');
    const [loading, setLoading] = useState(false);

    const enviarCartaASanta = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setRespuesta('');

        try {
            const response = await fetch('/api/carta', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nombre, ciudad, carta }),
            });

            const data = await response.json();

            if (response.ok) {
                setRespuesta(data.respuesta);
            } else {
                setRespuesta(data.error || 'Oops, algo salió mal al enviar tu carta.');
            }
        } catch (error) {
            console.error('Error de red:', error);
            setRespuesta('No se pudo conectar con el servidor de Santa Claus. Inténtalo más tarde.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto p-6 bg-white rounded-lg shadow-lg border border-gray-200 mt-10">
            <h1 className="text-3xl font-extrabold text-red-600 mb-6 text-center">
                Escríbele a Santa Claus 🎅✨
            </h1>

            <form onSubmit={enviarCartaASanta} className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-gray-700">Tu Nombre:</label>
                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        placeholder="Ej. Sofía"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700">Tu Ciudad:</label>
                    <input
                        type="text"
                        value={ciudad}
                        onChange={(e) => setCiudad(e.target.value)}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        placeholder="Ej. Madrid"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700">Tu Carta:</label>
                    <textarea
                        value={carta}
                        onChange={(e) => setCarta(e.target.value)}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md h-32 focus:ring-red-500 focus:border-red-500"
                        placeholder="Querido Santa, este año me he portado muy bien..."
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-red-600 text-white font-bold p-3 rounded-md hover:bg-red-700 transition duration-200 disabled:bg-gray-400"
                >
                    {loading ? 'Enviando al Polo Norte... ❄️' : 'Enviar Carta 📮'}
                </button>
            </form>

            {respuesta && (
                <div className="mt-8 p-5 bg-red-50 rounded-lg border border-red-200">
                    <h2 className="text-xl font-bold text-red-800 mb-2">Respuesta desde el Polo Norte:</h2>
                    <p className="text-gray-700 whitespace-pre-line leading-relaxed italic">
                        {respuesta}
                    </p>
                </div>
            )}
        </div>
    );
}
