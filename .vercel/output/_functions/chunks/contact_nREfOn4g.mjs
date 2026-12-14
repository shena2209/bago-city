import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { Resend } from "resend";
import { i as setOnSetGetEnv, n as getEnv$1, t as createInvalidVariablesError } from "./runtime_E-0ehvbw.mjs";
// node_modules/astro/dist/env/validators.js
function getEnvFieldType(options) {
	const optional = options.optional ? options.default !== void 0 ? false : true : false;
	let type;
	if (options.type === "enum") type = options.values.map((v) => `'${v}'`).join(" | ");
	else type = options.type;
	return `${type}${optional ? " | undefined" : ""}`;
}
var stringValidator = ({ max, min, length, url, includes, startsWith, endsWith }) => (input) => {
	if (typeof input !== "string") return {
		ok: false,
		errors: ["type"]
	};
	const errors = [];
	if (max !== void 0 && !(input.length <= max)) errors.push("max");
	if (min !== void 0 && !(input.length >= min)) errors.push("min");
	if (length !== void 0 && !(input.length === length)) errors.push("length");
	if (url !== void 0 && !URL.canParse(input)) errors.push("url");
	if (includes !== void 0 && !input.includes(includes)) errors.push("includes");
	if (startsWith !== void 0 && !input.startsWith(startsWith)) errors.push("startsWith");
	if (endsWith !== void 0 && !input.endsWith(endsWith)) errors.push("endsWith");
	if (errors.length > 0) return {
		ok: false,
		errors
	};
	return {
		ok: true,
		value: input
	};
};
var numberValidator = ({ gt, min, lt, max, int }) => (input) => {
	const num = Number.parseFloat(input ?? "");
	if (isNaN(num)) return {
		ok: false,
		errors: ["type"]
	};
	const errors = [];
	if (gt !== void 0 && !(num > gt)) errors.push("gt");
	if (min !== void 0 && !(num >= min)) errors.push("min");
	if (lt !== void 0 && !(num < lt)) errors.push("lt");
	if (max !== void 0 && !(num <= max)) errors.push("max");
	if (int !== void 0) {
		const isInt = Number.isInteger(num);
		if (!(int ? isInt : !isInt)) errors.push("int");
	}
	if (errors.length > 0) return {
		ok: false,
		errors
	};
	return {
		ok: true,
		value: num
	};
};
var booleanValidator = (input) => {
	const bool = input === "true" ? true : input === "false" ? false : void 0;
	if (typeof bool !== "boolean") return {
		ok: false,
		errors: ["type"]
	};
	return {
		ok: true,
		value: bool
	};
};
var enumValidator = ({ values }) => (input) => {
	if (!(typeof input === "string" ? values.includes(input) : false)) return {
		ok: false,
		errors: ["type"]
	};
	return {
		ok: true,
		value: input
	};
};
function selectValidator(options) {
	switch (options.type) {
		case "string": return stringValidator(options);
		case "number": return numberValidator(options);
		case "boolean": return booleanValidator;
		case "enum": return enumValidator(options);
	}
}
function validateEnvVariable(value, options) {
	const isOptional = options.optional || options.default !== void 0;
	if (isOptional && value === void 0) return {
		ok: true,
		value: options.default
	};
	if (!isOptional && value === void 0) return {
		ok: false,
		errors: ["missing"]
	};
	return selectValidator(options)(value);
}
// \0virtual:astro:env/internal
var schema = {
	"RESEND_API_KEY": {
		"context": "server",
		"access": "secret",
		"optional": true,
		"type": "string"
	},
	"CONTACT_TO_EMAIL": {
		"context": "server",
		"access": "secret",
		"optional": true,
		"type": "string"
	}
};
// \0astro:env/server
/** @returns {string} */
var getEnv = (key) => {
	return getEnv$1(key);
};
var _internalGetSecret = (key) => {
	const rawVariable = getEnv(key);
	const variable = rawVariable === "" ? void 0 : rawVariable;
	const options = schema[key];
	const result = validateEnvVariable(variable, options);
	if (result.ok) return result.value;
	const type = getEnvFieldType(options);
	throw createInvalidVariablesError(key, type, result);
};
setOnSetGetEnv(() => {
	RESEND_API_KEY = _internalGetSecret("RESEND_API_KEY");
	CONTACT_TO_EMAIL = _internalGetSecret("CONTACT_TO_EMAIL");
});
var RESEND_API_KEY = _internalGetSecret("RESEND_API_KEY");
var CONTACT_TO_EMAIL = _internalGetSecret("CONTACT_TO_EMAIL");
// src/pages/api/contact.js
var contact_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#039;");
}
async function POST({ request }) {
	const formData = await request.formData();
	if (formData.get("website")) return Response.json({ ok: true });
	const name = String(formData.get("name") ?? "").trim();
	const email = String(formData.get("email") ?? "").trim();
	const message = String(formData.get("message") ?? "").trim();
	const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
	if (!name || !emailLooksValid || !message || name.length > 100 || message.length > 2e3) return Response.json({
		ok: false,
		error: "Please enter a valid name, email, and message."
	}, { status: 400 });
	if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
		console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
		return Response.json({
			ok: false,
			error: "The inquiry service is currently unavailable."
		}, { status: 503 });
	}
	const resend = new Resend(RESEND_API_KEY);
	try {
		const safeName = escapeHtml(name);
		const safeEmail = escapeHtml(email);
		const safeMessage = escapeHtml(message).replaceAll("\n", "<br>");
		const { error } = await resend.emails.send({
			from: "Website Contact <onboarding@resend.dev>",
			to: CONTACT_TO_EMAIL,
			replyTo: email,
			subject: "New website contact message",
			text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
			html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0;padding:32px 16px;background:#f2f5f3;font-family:Arial,sans-serif;color:#1f2933;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:533px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dfe7e2;">
      <tr>
        <td style="background:#173f35;padding:28px;">
          <h1 style="margin:0 0 8px;font-size:23px;line-height:1.2;letter-spacing:2px;color:#e4b84b;">SHENA</h1>
          <p style="margin:0;font-size:13px;color:#ffffff;">New message from your contact form</p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h2 style="margin:0 0 20px;font-size:16px;line-height:1.4;color:#1f2933;">Contact details</h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:13px;">
            <tr>
              <td style="padding:8px 0;color:#173f35;"><strong>Name:</strong> <span style="color:#1f2933;">${safeName}</span></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#173f35;"><strong>Email:</strong>
                <a href="mailto:${safeEmail}" style="color:#0f766e;">${safeEmail}</a>
              </td>
            </tr>
          </table>
          <div style="margin-top:18px;">
            <p style="margin:0 0 10px;font-size:13px;font-weight:bold;color:#173f35;">Message</p>
            <div style="padding:16px;background:#f7f9f8;border-left:4px solid #e4b84b;border-radius:4px;font-size:13px;line-height:1.7;color:#1f2933;">
              ${safeMessage}
            </div>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;border-top:1px solid #edf1ee;background:#fafbfa;font-size:11px;line-height:1.5;color:#738079;">
          Sent from the SHENA website. Reply directly to this email to respond.
        </td>
      </tr>
    </table>
  </body>
</html>`
		});
		if (error) {
			console.error(error);
			return Response.json({
				ok: false,
				error: "The message could not be sent. Please try again."
			}, { status: 502 });
		}
		return Response.json({ ok: true });
	} catch (error) {
		console.error(error);
		return Response.json({
			ok: false,
			error: "The message could not be sent. Please try again."
		}, { status: 502 });
	}
}
// \0virtual:astro:page:src/pages/api/contact@_@js
var page = () => contact_exports;
export { page };
