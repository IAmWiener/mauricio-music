import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { name, email, message } = await request.json()

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    // Usar Resend API (más confiable para serverless)
    const resendApiKey = process.env.RESEND_API_KEY

    if (!resendApiKey) {
      console.error("RESEND_API_KEY no está configurada")
      return NextResponse.json(
        {
          error: "Configuración de email no disponible. Contacta al administrador.",
        },
        { status: 500 },
      )
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Mauricio Sound <onboarding@resend.dev>", // Dominio por defecto de Resend
        to: ["wienerwilliam31@gmail.com"],
        reply_to: email, // Para que puedas responder directamente al usuario
        subject: `Nuevo mensaje de contacto de ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 300;">
                🎵 Mauricio Sound
              </h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">
                Nuevo mensaje de contacto
              </p>
            </div>
            
            <div style="padding: 40px 30px;">
              <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 25px; border-left: 4px solid #667eea;">
                <h2 style="color: #333; margin-top: 0; font-size: 20px; font-weight: 600;">
                  📋 Información del contacto
                </h2>
                <div style="margin: 15px 0;">
                  <strong style="color: #555;">Nombre:</strong> 
                  <span style="color: #333; margin-left: 10px;">${name}</span>
                </div>
                <div style="margin: 15px 0;">
                  <strong style="color: #555;">Email:</strong> 
                  <a href="mailto:${email}" style="color: #667eea; text-decoration: none; margin-left: 10px;">${email}</a>
                </div>
                <div style="margin: 15px 0;">
                  <strong style="color: #555;">Fecha:</strong> 
                  <span style="color: #333; margin-left: 10px;">${new Date().toLocaleString("es-ES", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}</span>
                </div>
              </div>
              
              <div style="background-color: #ffffff; padding: 25px; border-radius: 10px; border: 2px solid #e9ecef; margin-bottom: 25px;">
                <h2 style="color: #333; margin-top: 0; font-size: 20px; font-weight: 600;">
                  💬 Mensaje
                </h2>
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745;">
                  <p style="line-height: 1.8; color: #555; margin: 0; font-size: 16px; white-space: pre-wrap;">${message}</p>
                </div>
              </div>
              
              <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 10px;">
                <p style="color: #666; margin: 0; font-size: 14px;">
                  💡 <strong>Tip:</strong> Puedes responder directamente a este email para contactar con ${name}
                </p>
              </div>
            </div>
            
            <div style="background-color: #333; padding: 20px; text-align: center;">
              <p style="color: #ccc; margin: 0; font-size: 12px;">
                Este mensaje fue enviado desde el formulario de contacto de <strong>mauriciosound.com</strong>
              </p>
              <p style="color: #999; margin: 5px 0 0 0; font-size: 11px;">
                © ${new Date().getFullYear()} Mauricio Sound - Todos los derechos reservados
              </p>
            </div>
          </div>
        `,
        text: `
🎵 MAURICIO SOUND - Nuevo mensaje de contacto

📋 INFORMACIÓN DEL CONTACTO:
Nombre: ${name}
Email: ${email}
Fecha: ${new Date().toLocaleString("es-ES")}

💬 MENSAJE:
${message}

---
Este mensaje fue enviado desde mauriciosound.com
© ${new Date().getFullYear()} Mauricio Sound
        `,
      }),
    })

    if (!emailResponse.ok) {
      const errorData = await emailResponse.json()
      console.error("Error de Resend:", errorData)
      throw new Error("Error enviando email con Resend")
    }

    const result = await emailResponse.json()
    console.log("Email enviado exitosamente:", result)

    return NextResponse.json({ message: "Email enviado correctamente" }, { status: 200 })
  } catch (error) {
    console.error("Error enviando email:", error)
    return NextResponse.json(
      {
        error: "Error enviando el email. Inténtalo de nuevo.",
      },
      { status: 500 },
    )
  }
}
