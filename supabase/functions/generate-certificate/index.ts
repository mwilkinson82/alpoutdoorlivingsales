import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { PDFDocument, rgb, StandardFonts } from "https://esm.sh/pdf-lib@1.17.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { course_id, student_name } = await req.json();
    if (!course_id || !student_name) {
      return new Response(
        JSON.stringify({ error: "course_id and student_name are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check if certificate already exists
    const { data: existingCert } = await adminClient
      .from("certificates")
      .select("*")
      .eq("user_id", user.id)
      .eq("course_id", course_id)
      .maybeSingle();

    if (existingCert?.pdf_url) {
      return new Response(
        JSON.stringify({
          certificate: existingCert,
          message: "Certificate already exists",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Verify course completion — all lessons must be completed
    const { data: lessons } = await adminClient
      .from("lessons")
      .select("id")
      .eq("course_id", course_id);

    if (!lessons || lessons.length === 0) {
      return new Response(
        JSON.stringify({ error: "Course has no lessons" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: progress } = await adminClient
      .from("lesson_progress")
      .select("lesson_id")
      .eq("user_id", user.id)
      .eq("course_id", course_id)
      .eq("is_completed", true);

    const completedIds = new Set((progress || []).map((p) => p.lesson_id));
    const allComplete = lessons.every((l) => completedIds.has(l.id));

    if (!allComplete) {
      return new Response(
        JSON.stringify({
          error: "Course not fully completed",
          completed: completedIds.size,
          total: lessons.length,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get course info
    const { data: course } = await adminClient
      .from("courses")
      .select("title")
      .eq("id", course_id)
      .single();

    // Generate certificate number
    const { data: seqData } = await adminClient.rpc("nextval_certificate_seq");
    const seqNum = seqData || Math.floor(Math.random() * 90000) + 10000;
    const certNumber = `ALP-OLS-${new Date().getFullYear()}-${seqNum}`;

    // Generate PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([842, 595]); // A4 landscape
    const { width, height } = page.getSize();

    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const timesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

    // Colors
    const darkBg = rgb(0.06, 0.08, 0.12);
    const gold = rgb(0.89, 0.72, 0.32);
    const lightGold = rgb(0.95, 0.85, 0.55);
    const white = rgb(1, 1, 1);
    const mutedWhite = rgb(0.7, 0.73, 0.78);

    // Background
    page.drawRectangle({
      x: 0,
      y: 0,
      width,
      height,
      color: darkBg,
    });

    // Gold border
    const borderInset = 20;
    page.drawRectangle({
      x: borderInset,
      y: borderInset,
      width: width - borderInset * 2,
      height: height - borderInset * 2,
      borderColor: gold,
      borderWidth: 1.5,
      color: undefined,
      opacity: 0,
      borderOpacity: 0.4,
    });

    // Inner border
    const innerInset = 30;
    page.drawRectangle({
      x: innerInset,
      y: innerInset,
      width: width - innerInset * 2,
      height: height - innerInset * 2,
      borderColor: gold,
      borderWidth: 0.5,
      color: undefined,
      opacity: 0,
      borderOpacity: 0.2,
    });

    // Helper to center text
    const centerText = (
      text: string,
      font: any,
      size: number,
      y: number,
      color: any
    ) => {
      const textWidth = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x: (width - textWidth) / 2,
        y,
        size,
        font,
        color,
      });
    };

    // ALP CERTIFICATION header
    centerText("ALP CERTIFICATION", helveticaBold, 14, height - 70, gold);

    // Decorative line
    const lineY = height - 85;
    const lineHalfW = 100;
    page.drawLine({
      start: { x: width / 2 - lineHalfW, y: lineY },
      end: { x: width / 2 + lineHalfW, y: lineY },
      thickness: 0.5,
      color: gold,
      opacity: 0.4,
    });

    // "This certifies that"
    centerText("This certifies that", timesItalic, 13, height - 130, mutedWhite);

    // Student name
    centerText(student_name, helveticaBold, 32, height - 175, white);

    // Decorative line under name
    const nameLineY = height - 190;
    page.drawLine({
      start: { x: width / 2 - 150, y: nameLineY },
      end: { x: width / 2 + 150, y: nameLineY },
      thickness: 0.5,
      color: gold,
      opacity: 0.3,
    });

    // "has successfully completed"
    centerText(
      "has successfully completed",
      timesItalic,
      13,
      height - 225,
      mutedWhite
    );

    // Course title
    centerText(
      course?.title || "Deal Making Dominance",
      helveticaBold,
      22,
      height - 260,
      lightGold
    );

    // Subtitle
    centerText(
      "High-Ticket Outdoor Living Sales Training",
      helvetica,
      11,
      height - 282,
      mutedWhite
    );

    // "and is hereby designated"
    centerText(
      "and is hereby designated",
      timesItalic,
      13,
      height - 320,
      mutedWhite
    );

    // Designation
    centerText("ALP Certified", helveticaBold, 20, height - 355, gold);
    centerText(
      "Outdoor Living Sales Professional",
      helveticaBold,
      20,
      height - 380,
      gold
    );

    // Bottom section
    const bottomY = 75;

    // Date
    const dateStr = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const dateLabel = `Date: ${dateStr}`;
    page.drawText(dateLabel, {
      x: 60,
      y: bottomY,
      size: 9,
      font: helvetica,
      color: mutedWhite,
    });

    // Certificate ID
    const certIdLabel = `Certificate ID: ${certNumber}`;
    page.drawText(certIdLabel, {
      x: 60,
      y: bottomY - 16,
      size: 8,
      font: helvetica,
      color: mutedWhite,
    });

    // Signature area
    const sigX = width - 250;
    page.drawLine({
      start: { x: sigX, y: bottomY + 15 },
      end: { x: sigX + 180, y: bottomY + 15 },
      thickness: 0.5,
      color: gold,
      opacity: 0.4,
    });
    const sigName = "Marshall Wilkinson";
    const sigNameW = helveticaBold.widthOfTextAtSize(sigName, 10);
    page.drawText(sigName, {
      x: sigX + (180 - sigNameW) / 2,
      y: bottomY,
      size: 10,
      font: helveticaBold,
      color: white,
    });
    const sigTitle = "Founder – ALP";
    const sigTitleW = helvetica.widthOfTextAtSize(sigTitle, 8);
    page.drawText(sigTitle, {
      x: sigX + (180 - sigTitleW) / 2,
      y: bottomY - 14,
      size: 8,
      font: helvetica,
      color: mutedWhite,
    });

    const pdfBytes = await pdfDoc.save();

    // Upload PDF to storage
    const fileName = `${user.id}/${course_id}/certificate-${certNumber}.pdf`;
    const { error: uploadError } = await adminClient.storage
      .from("course-resources")
      .upload(fileName, pdfBytes, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      // Fall back to returning the PDF directly without storing URL
    }

    // Create signed URL (valid for 10 years)
    const { data: signedData } = await adminClient.storage
      .from("course-resources")
      .createSignedUrl(fileName, 60 * 60 * 24 * 365 * 10);

    const pdfUrl = signedData?.signedUrl || null;

    // Upsert certificate record
    const { data: cert, error: certError } = await adminClient
      .from("certificates")
      .upsert(
        {
          user_id: user.id,
          course_id,
          certificate_number: certNumber,
          student_name,
          pdf_url: pdfUrl,
          issued_at: new Date().toISOString(),
        },
        { onConflict: "user_id,course_id" }
      )
      .select()
      .single();

    if (certError) {
      console.error("Certificate DB error:", certError);
      // Still return the PDF even if DB insert fails
      return new Response(pdfBytes, {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="ALP-Certificate-${certNumber}.pdf"`,
        },
      });
    }

    return new Response(JSON.stringify({ certificate: cert }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Certificate generation error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to generate certificate" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
