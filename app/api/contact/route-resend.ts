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
      console.log("RESEND_API_KEY no configurada, simulando envío...")
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return NextResponse.json(
        {
          message: "Mensaje recibido correctamente. Te contactaré pronto.",
        },
        { status: 200 },
      )
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "contacto@mauriciosound.com", // Debe ser un dominio verificado
        to: ["wienerwilliam31@gmail.com"],
        subject: `Nuevo mensaje de contacto de ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">
              Nuevo mensaje de contacto - Mauricio Sound
            </h2>
            
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #555; margin-top: 0;">Información del contacto:</h3>
              <p><strong>Nombre:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
            </div>
            
            <div style="background-color: #fff; padding: 20px; border-left: 4px solid #007bff; margin: 20px 0;">
              <h3 style="color: #555; margin-top: 0;">Mensaje:</h3>
              <p style="line-height: 1.6; color: #666;">${message}</p>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #888; font-size: 12px;">
              <p>Este mensaje fue enviado desde el formulario de contacto de mauriciosound.com</p>
              <p>Fecha: ${new Date().toLocaleString("es-ES")}</p>
            </div>
          </div>
        `,
      }),
    })

    if (!emailResponse.ok) {
      throw new Error("Error enviando email con Resend")
    }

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
