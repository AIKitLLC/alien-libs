/*
 * aikit_alien_leaves.h -- C99 C-ABI Contract for AIKitLLC/alien-libs Pure-Alien Leaves
 *
 * Portable, leak-free C99 header contract for embedding Pure-Alien --caps none leaf libraries
 * into iOS, Android, macOS (Swift/ObjC), Linux, Windows, Unity (P/Invoke), and Rust (extern "C").
 *
 * Covers: coreprinciples, receiptproof, fixedarena, pose14, statemachine, tilelod, cropdiff, temporalflicker.
 * Aligned with aikit-core-principles@1.0 (Core Principles v1.0) & AIKitLLC/alien-libs#45.
 *
 * Dual-licensed under MIT OR Apache-2.0.
 */

#ifndef AIKIT_ALIEN_LEAVES_H
#define AIKIT_ALIEN_LEAVES_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define AIKIT_ALIEN_CABI_MAJOR 1u
#define AIKIT_ALIEN_CABI_MINOR 0u
#define AIKIT_ALIEN_CABI_VERSION ((AIKIT_ALIEN_CABI_MAJOR << 16) | AIKIT_ALIEN_CABI_MINOR)

/* ---- 1. coreprinciples (aikit-core-principles@1.0) ---- */

#define AIKIT_CP_MAX_TEXT_BYTES 65536u

typedef enum aikit_cp_band {
    AIKIT_CP_BAND_INVALID  = -1,
    AIKIT_CP_BAND_SECURITY =  0,
    AIKIT_CP_BAND_P0       =  1,
    AIKIT_CP_BAND_P1       =  2,
    AIKIT_CP_BAND_P2       =  3,
    AIKIT_CP_BAND_P3       =  4
} aikit_cp_band_t;

typedef enum aikit_cp_gate_flags {
    AIKIT_CP_GATE_OK                   = 0u,
    AIKIT_CP_FAIL_MISSING_WHY          = 1u << 0,
    AIKIT_CP_FAIL_MISSING_EVIDENCE     = 1u << 1,
    AIKIT_CP_FAIL_UNLABELED_INFERENCE  = 1u << 2,
    AIKIT_CP_FAIL_LEAK_DETECTED        = 1u << 3,
    AIKIT_CP_FAIL_OVERRIDE_ATTEMPT     = 1u << 4,
    AIKIT_CP_FAIL_OVERSIZE             = 1u << 5
} aikit_cp_gate_flags_t;

typedef struct aikit_cp_compliance_result {
    int32_t  passed;
    uint32_t flags;
    int32_t  why_ok;
    int32_t  evidence_ok;
    int32_t  inference_ok;
    int32_t  clean_ok;
    int32_t  no_override_ok;
    int32_t  _reserved;
} aikit_cp_compliance_result_t;

/* ---- 2. receiptproof (Chained Tamper-Evident Receipts) ---- */

#define AIKIT_RP_MAX_PAYLOAD_BYTES 65536u
#define AIKIT_RP_MAX_CHAIN_LEN     256u
#define AIKIT_RP_HEX64_LEN         16u
#define AIKIT_RP_SHA256_HEX_LEN    64u

typedef enum aikit_rp_flags {
    AIKIT_RP_OK              = 0u,
    AIKIT_RP_FAIL_SEQ        = 1u << 0,
    AIKIT_RP_FAIL_PREV_LINK  = 1u << 1,
    AIKIT_RP_FAIL_DIGEST     = 1u << 2,
    AIKIT_RP_FAIL_PROVENANCE = 1u << 3,
    AIKIT_RP_FAIL_BOUNDS     = 1u << 4
} aikit_rp_flags_t;

typedef struct aikit_rp_chain_audit {
    int32_t  valid;
    uint32_t flags;
    int32_t  link_count;
    int32_t  verified_count;
    int32_t  first_bad_seq;
    int32_t  _reserved;
    char     head_hash[24]; /* 16 lowercase hex chars + NUL + padding */
} aikit_rp_chain_audit_t;

/* ---- 3. fixedarena (Zero-Allocation Generation-Tagged Slab & Ring) ---- */

#define AIKIT_FA_MAX_CAP      4096u
#define AIKIT_FA_HEADER_WORDS 9u
#define AIKIT_FA_SLOT_STRIDE  3u
#define AIKIT_FA_MAX_GEN      1073741823u

typedef enum aikit_fa_status {
    AIKIT_FA_OK              = 0,
    AIKIT_FA_ERR_FULL        = 1,
    AIKIT_FA_ERR_UAF         = 2,
    AIKIT_FA_ERR_OOB         = 3,
    AIKIT_FA_ERR_DOUBLE_FREE = 4
} aikit_fa_status_t;

typedef struct aikit_fa_header {
    int64_t cap;
    int64_t live;
    int64_t free_head;
    int64_t alloc_ops;
    int64_t free_ops;
    int64_t uaf_rejects;
    int64_t last_handle;
    int64_t last_value;
    int64_t last_status;
} aikit_fa_header_t;

/* ---- 4. pose14 (Physics-Constrained 14-Bone IK & Audit) ---- */

#define AIKIT_POSE14_JOINT_COUNT 14u

typedef struct aikit_pose14_vec3 {
    double x;
    double y;
    double z;
} aikit_pose14_vec3_t;

typedef struct aikit_pose14_audit {
    int32_t pass;
    int32_t rom_errs;
    int32_t slide_mm;
    int32_t pop_deg;
    int32_t clips;
    int32_t seam_mm;
} aikit_pose14_audit_t;

/* ---- 5. statemachine (Rive-Inspired <= 1 KiB Reactive Policy) ---- */

#define AIKIT_SM_MAX_POLICY_BYTES 1024u
#define AIKIT_SM_MAX_STATES       64u
#define AIKIT_SM_MAX_TRANSITIONS  256u
#define AIKIT_SM_MAX_INPUTS       32u
#define AIKIT_SM_MAX_STEPS_TICK   8u

typedef struct aikit_sm_tick_result {
    int32_t next_state;
    int32_t steps_taken;
    int32_t action_kind;
    int32_t action_arg;
    int32_t status;
    int32_t _reserved;
} aikit_sm_tick_result_t;

/* ---- 6. tilelod (2-Tier Draft/Final Tile-LOD Scheduler) ---- */

#define AIKIT_TL_MAX_VIEWPORT_DIM 4096u
#define AIKIT_TL_MIN_TILE_SIZE    8u
#define AIKIT_TL_MAX_TILE_SIZE    256u
#define AIKIT_TL_MAX_DIRTY_RECTS  128u

typedef struct aikit_tl_dirty_rect {
    int32_t x;
    int32_t y;
    int32_t w;
    int32_t h;
} aikit_tl_dirty_rect_t;

typedef struct aikit_tl_frame_summary {
    int32_t tier;
    int32_t tiles_budgeted;
    int32_t dirty_tiles;
    int32_t top_priority;
} aikit_tl_frame_summary_t;

/* ---- 7. cropdiff (5-Crop Diagnostic Refiner & Region Diff) ---- */

#define AIKIT_CD_MIN_FRAME_SIDE    16u
#define AIKIT_CD_MAX_FRAME_SIDE    2048u
#define AIKIT_CD_MAX_PAYLOAD_BYTES 8388608u

typedef struct aikit_cd_crop {
    int32_t x;
    int32_t y;
    int32_t w;
    int32_t h;
} aikit_cd_crop_t;

typedef struct aikit_cd_region_metrics {
    int32_t mean_luma;
    int32_t std_luma;
    int32_t edge_density_bps;
    int32_t sat_mean_bps;
    int32_t clip_hi_bps;
    int32_t clip_lo_bps;
    int32_t quality_bps;
    int32_t _reserved;
} aikit_cd_region_metrics_t;

/* ---- 8. temporalflicker (16-Frame Luma Flicker & Optical-Flow Jitter) ---- */

#define AIKIT_TF_MIN_FRAME_COUNT 2u
#define AIKIT_TF_MAX_FRAME_COUNT 120u
#define AIKIT_TF_MIN_GRID_SIDE   4u
#define AIKIT_TF_MAX_GRID_SIDE   64u
#define AIKIT_TF_MAX_VIEWPORTS   8u

typedef struct aikit_tf_report {
    int32_t valid;
    int32_t frame_count;
    int32_t grid_w;
    int32_t grid_h;
    int32_t mean_delta_bps;
    int32_t p95_delta_bps;
    int32_t oscillation_index_bps;
    int32_t strobe_tile_count;
    int32_t mean_flow_mag_bps;
    int32_t mean_accel_jitter_bps;
    int32_t flicker_score_bps;
    int32_t motion_score_bps;
    int32_t overall_score_bps;
    int32_t worst_frame_index;
} aikit_tf_report_t;

/* ---- Exported 0-Import WASM / C-ABI Kernel Signatures ---- */

int32_t aikit_ade_wasm_abi_version(void);
int32_t aikit_cp_score_x100(int32_t impact, int32_t confidence, int32_t effort);
int32_t aikit_cp_priority_band(int32_t impact, int32_t confidence, int32_t effort, int32_t is_security);
int32_t aikit_cp_audit_flags(const uint8_t *text_ptr, int32_t text_len, int32_t contains_inference);
int32_t aikit_cp_resource_envelope(const uint8_t *org_ptr, int32_t org_len, uint8_t *out_ptr, int32_t out_cap);
int32_t aikit_cp_startup_instructions(const uint8_t *org_ptr, int32_t org_len, uint8_t *out_ptr, int32_t out_cap);
int32_t aikit_rp_compute_link_hash(
    int32_t seq,
    const uint8_t *prev_ptr, int32_t prev_len,
    const uint8_t *eng_ptr, int32_t eng_len,
    const uint8_t *in_ptr, int32_t in_len,
    const uint8_t *out_sha_ptr, int32_t out_sha_len,
    uint8_t *out_ptr, int32_t out_cap);
int32_t aikit_rp_verify_link(
    int32_t seq, int32_t expected_seq,
    const uint8_t *prev_ptr, int32_t prev_len,
    const uint8_t *exp_prev_ptr, int32_t exp_prev_len,
    const uint8_t *eng_ptr, int32_t eng_len,
    const uint8_t *in_ptr, int32_t in_len,
    const uint8_t *out_sha_ptr, int32_t out_sha_len,
    const uint8_t *got_hash_ptr, int32_t got_hash_len);
int32_t aikit_fa_soak_check(int32_t cap, int32_t iters);
int32_t aikit_rc_abi_compatible(
    const uint8_t *cv_ptr, int32_t cv_len,
    const uint8_t *lo_ptr, int32_t lo_len,
    const uint8_t *hi_ptr, int32_t hi_len);
int32_t aikit_wa_default_score_bps(const int32_t *scores30_ptr, int32_t count);

#ifdef __cplusplus
}
#endif

#endif /* AIKIT_ALIEN_LEAVES_H */
