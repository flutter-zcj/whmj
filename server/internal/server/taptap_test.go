package server

import (
	"testing"
	"time"
)

// openid 映射必须稳定且不含原始 openid，避免把平台标识直接当账号暴露。
func TestTapTapUserName(t *testing.T) {
	a := taptapUserName("o6_bmjrPTlm6_2sgVt7hMZOPfL2M")
	b := taptapUserName("o6_bmjrPTlm6_2sgVt7hMZOPfL2M")
	c := taptapUserName("another-openid")

	if a != b {
		t.Fatalf("同一 openid 映射不一致: %s != %s", a, b)
	}
	if a == c {
		t.Fatalf("不同 openid 映射相同: %s", a)
	}
	if len(a) != 19 {
		t.Fatalf("账号名长度异常: %d (%s)", len(a), a)
	}
}

// 默认按成年处理，不拦截。
func TestComplianceDefaultAdult(t *testing.T) {
	t.Setenv("TAPTAP_FORCE_MINOR", "")
	got := taptapComplianceStatus(time.Date(2026, 11, 29, 12, 0, 0, 0, time.UTC))

	if !got.Adult || got.Restricted {
		t.Fatalf("默认应按成年放行: %+v", got)
	}
}

// 未成年模式：仅周五六日 20 点放行，其余时段拦截。
func TestComplianceMinorHours(t *testing.T) {
	t.Setenv("TAPTAP_FORCE_MINOR", "1")
	loc, err := time.LoadLocation("Asia/Shanghai")
	if err != nil {
		t.Skipf("无上海时区数据: %v", err)
	}

	// 2026/11/27 是周五。
	in := taptapComplianceStatus(time.Date(2026, 11, 27, 20, 30, 0, 0, loc))
	if in.Adult || in.Restricted {
		t.Fatalf("周五 20:30 应放行: %+v", in)
	}

	out := taptapComplianceStatus(time.Date(2026, 11, 27, 19, 59, 0, 0, loc))
	if out.Adult || !out.Restricted {
		t.Fatalf("周五 19:59 应拦截: %+v", out)
	}

	weekday := taptapComplianceStatus(time.Date(2026, 11, 30, 20, 30, 0, 0, loc))
	if weekday.Adult || !weekday.Restricted {
		t.Fatalf("周一 20:30 应拦截: %+v", weekday)
	}
}

// 未配置凭证时 code 直接当 openid，便于本地联调。
func TestExchangeCodeFallback(t *testing.T) {
	t.Setenv("TAPTAP_APPID", "")
	t.Setenv("TAPTAP_SECRET", "")

	got, err := exchangeTapTapCode("test-code-001")
	if err != nil || got != "test-code-001" {
		t.Fatalf("本地降级失败: got=%s err=%v", got, err)
	}

	if _, err := exchangeTapTapCode("x"); err == nil {
		t.Fatal("过短的 code 应报错")
	}
}
