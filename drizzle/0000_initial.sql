CREATE TABLE "device_current_state" (
	"device_id" text PRIMARY KEY NOT NULL,
	"status" text DEFAULT 'unknown' NOT NULL,
	"voltage_b" double precision,
	"current_b" double precision,
	"power_b" double precision,
	"energy_b" double precision,
	"frequency_b" double precision,
	"relay_state" boolean,
	"last_seen" timestamp with time zone,
	"telemetry_at" timestamp with time zone,
	"relay_at" timestamp with time zone,
	"status_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "device_current_state" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "devices" (
	"device_id" text PRIMARY KEY NOT NULL,
	"name" text,
	"location" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "devices" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"ip_hash" text NOT NULL,
	"attempted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "login_attempts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "relay_commands" (
	"command_id" text PRIMARY KEY NOT NULL,
	"device_id" text NOT NULL,
	"requested_state" boolean NOT NULL,
	"actual_state" boolean,
	"source" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"acknowledged_at" timestamp with time zone,
	"error_message" text
);
--> statement-breakpoint
ALTER TABLE "relay_commands" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rfid_cards" (
	"uid" text PRIMARY KEY NOT NULL,
	"label" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "rfid_cards" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rfid_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"mqtt_message_id" text NOT NULL,
	"device_id" text NOT NULL,
	"uid" text NOT NULL,
	"recognized" boolean NOT NULL,
	"received_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rfid_events_mqtt_message_id_unique" UNIQUE("mqtt_message_id")
);
--> statement-breakpoint
ALTER TABLE "rfid_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "telemetry" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"mqtt_message_id" text NOT NULL,
	"device_id" text NOT NULL,
	"voltage_b" double precision,
	"current_b" double precision,
	"power_b" double precision,
	"energy_b" double precision,
	"frequency_b" double precision,
	"device_timestamp" timestamp with time zone,
	"received_at" timestamp with time zone NOT NULL,
	CONSTRAINT "telemetry_mqtt_message_id_unique" UNIQUE("mqtt_message_id")
);
--> statement-breakpoint
ALTER TABLE "telemetry" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "whitelist_sync" (
	"id" text PRIMARY KEY NOT NULL,
	"synced" boolean NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "whitelist_sync" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "idx_login_attempts_ip" ON "login_attempts" USING btree ("ip_hash","attempted_at");--> statement-breakpoint
CREATE INDEX "idx_relay_commands_device_requested" ON "relay_commands" USING btree ("device_id","requested_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_rfid_events_received" ON "rfid_events" USING btree ("received_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_telemetry_device_received" ON "telemetry" USING btree ("device_id","received_at" DESC NULLS LAST);