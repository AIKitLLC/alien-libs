/*
 * cabi_check.c -- Deterministic C99 ABI layout, alignment, size & enum verifier for aikit_alien_leaves.h.
 */

#include "aikit_alien_leaves.h"

#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>

#define CHECK_EQ(label, got, want)                                                          \
    do {                                                                                    \
        if ((got) != (want)) {                                                              \
            fprintf(stderr, "[FAIL] %s: got=%zu want=%zu\n", (label), (size_t)(got), (size_t)(want)); \
            return 1;                                                                       \
        }                                                                                   \
    } while (0)

int main(void) {
    CHECK_EQ("CABI_VERSION", AIKIT_ALIEN_CABI_VERSION, 0x00010000u);

    /* 1. coreprinciples */
    CHECK_EQ("sizeof(aikit_cp_compliance_result_t)", sizeof(aikit_cp_compliance_result_t), 32u);
    CHECK_EQ("offsetof(flags)", offsetof(aikit_cp_compliance_result_t, flags), 4u);
    CHECK_EQ("AIKIT_CP_FAIL_OVERSIZE", AIKIT_CP_FAIL_OVERSIZE, 32u);

    /* 2. receiptproof */
    CHECK_EQ("sizeof(aikit_rp_chain_audit_t)", sizeof(aikit_rp_chain_audit_t), 48u);
    CHECK_EQ("offsetof(head_hash)", offsetof(aikit_rp_chain_audit_t, head_hash), 24u);
    CHECK_EQ("AIKIT_RP_FAIL_BOUNDS", AIKIT_RP_FAIL_BOUNDS, 16u);

    /* 3. fixedarena */
    CHECK_EQ("sizeof(aikit_fa_header_t)", sizeof(aikit_fa_header_t), AIKIT_FA_HEADER_WORDS * sizeof(int64_t));
    CHECK_EQ("offsetof(last_status)", offsetof(aikit_fa_header_t, last_status), 64u);
    CHECK_EQ("AIKIT_FA_ERR_DOUBLE_FREE", AIKIT_FA_ERR_DOUBLE_FREE, 4u);

    /* 4. pose14 */
    CHECK_EQ("sizeof(aikit_pose14_vec3_t)", sizeof(aikit_pose14_vec3_t), 24u);
    CHECK_EQ("sizeof(aikit_pose14_audit_t)", sizeof(aikit_pose14_audit_t), 24u);
    CHECK_EQ("AIKIT_POSE14_JOINT_COUNT", AIKIT_POSE14_JOINT_COUNT, 14u);

    /* 5. statemachine */
    CHECK_EQ("sizeof(aikit_sm_tick_result_t)", sizeof(aikit_sm_tick_result_t), 24u);
    CHECK_EQ("AIKIT_SM_MAX_POLICY_BYTES", AIKIT_SM_MAX_POLICY_BYTES, 1024u);

    /* 6. tilelod */
    CHECK_EQ("sizeof(aikit_tl_dirty_rect_t)", sizeof(aikit_tl_dirty_rect_t), 16u);
    CHECK_EQ("sizeof(aikit_tl_frame_summary_t)", sizeof(aikit_tl_frame_summary_t), 16u);
    CHECK_EQ("AIKIT_TL_MAX_DIRTY_RECTS", AIKIT_TL_MAX_DIRTY_RECTS, 128u);

    /* 7. cropdiff */
    CHECK_EQ("sizeof(aikit_cd_crop_t)", sizeof(aikit_cd_crop_t), 16u);
    CHECK_EQ("sizeof(aikit_cd_region_metrics_t)", sizeof(aikit_cd_region_metrics_t), 32u);
    CHECK_EQ("AIKIT_CD_MAX_PAYLOAD_BYTES", AIKIT_CD_MAX_PAYLOAD_BYTES, 8388608u);

    /* 8. temporalflicker */
    CHECK_EQ("sizeof(aikit_tf_report_t)", sizeof(aikit_tf_report_t), 56u);
    CHECK_EQ("AIKIT_TF_MAX_FRAME_COUNT", AIKIT_TF_MAX_FRAME_COUNT, 120u);

    printf("[PASS] cabi_check (C99 strict, 8 Pure-Alien leaf ABI contracts verified, version=0x%08x)\n",
           AIKIT_ALIEN_CABI_VERSION);
    return 0;
}
