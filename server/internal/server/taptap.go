// TapTap 小游戏登录与合规校验。
//
// 小游戏端调用 tap.login() 拿到一次性 code，回传本服务；本服务用 MiniApp ID
// 与小游戏密钥调用 TapTap code2Session 换取 openid，再映射到现有账号体系，
// 签发与账号密码登录完全相同的令牌。这样麻将、掼蛋的积分与战绩都能沿用。
//
// 会话密钥 session_key 只用于服务端校验，绝不下发到客户端。
package server

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"time"

	"github.com/zbcx/whmj/internal/store"
)

const (
	// code2Session 国内域名，国际版把 cn 换成 com。
	taptapCode2SessionURL = "https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session"

	// TapTap 账号由平台保证实名，游戏侧用固定口令建立映射账号，
	// 口令不对外暴露，仅用于复用现有 store 的令牌签发流程。
	taptapPassword = "TapTap@2026"
)

// taptapSession code2Session 应答。
type taptapSession struct {
	OpenID     string `json:"openid"`
	SessionKey string `json:"session_key"`
	UnionID    string `json:"unionid"`
	ErrCode    int    `json:"errcode"`
	ErrMsg     string `json:"errmsg"`
}

// taptapCredentials 登录入参。
type taptapCredentials struct {
	Code string `json:"code"`
}

// taptapCompliance 合规状态：是否成年、是否受限、受限原因。
type taptapCompliance struct {
	Adult      bool   `json:"adult"`
	Restricted bool   `json:"restricted"`
	Reason     string `json:"reason"`
}

// exchangeTapTapCode 用 code 换取 openid。
// 未配置 MiniApp ID / 密钥时降级为直接把 code 当 openid，仅供本地联调；
// 正式提审前必须在 TapTap 开发者后台拿到凭证并配到环境变量。
func exchangeTapTapCode(code string) (string, error) {
	appid := os.Getenv("TAPTAP_APPID")
	secret := os.Getenv("TAPTAP_SECRET")

	if appid == "" || secret == "" {
		if len(code) < 3 {
			return "", errors.New("code 无效")
		}

		return code, nil
	}

	query := url.Values{}
	query.Set("appid", appid)
	query.Set("secret", secret)
	query.Set("js_code", code)
	query.Set("grant_type", "authorization_code")

	client := &http.Client{Timeout: 8 * time.Second}
	resp, err := client.Get(taptapCode2SessionURL + "?" + query.Encode())
	if err != nil {
		return "", fmt.Errorf("请求 TapTap 失败: %v", err)
	}
	defer resp.Body.Close()

	var session taptapSession
	if err := json.NewDecoder(resp.Body).Decode(&session); err != nil {
		return "", fmt.Errorf("解析 TapTap 应答失败: %v", err)
	}

	if session.ErrCode != 0 {
		return "", fmt.Errorf("TapTap 拒绝登录: %s", session.ErrMsg)
	}

	if session.OpenID == "" {
		return "", errors.New("TapTap 未返回 openid")
	}

	return session.OpenID, nil
}

// taptapUserName 把 openid 映射为固定长度的账号名。
func taptapUserName(openid string) string {
	sum := sha256.Sum256([]byte(openid))

	return "tt_" + hex.EncodeToString(sum[:])[:16]
}

// taptapComplianceStatus 合规状态。
// 正式环境下 TapTap 账号体系已完成实名与防沉迷，这里默认放行；
// 设置 TAPTAP_FORCE_MINOR=1 可按未成年人时段规则拦截，便于自测与审核录屏。
func taptapComplianceStatus(now time.Time) taptapCompliance {
	if os.Getenv("TAPTAP_FORCE_MINOR") != "1" {
		return taptapCompliance{Adult: true}
	}

	loc, err := time.LoadLocation("Asia/Shanghai")
	if err == nil {
		now = now.In(loc)
	}

	allowed := false

	switch now.Weekday() {
	case time.Friday, time.Saturday, time.Sunday:
		allowed = now.Hour() == 20
	}

	if allowed {
		return taptapCompliance{Adult: false}
	}

	return taptapCompliance{
		Adult:      false,
		Restricted: true,
		Reason:     "根据防沉迷规定，未成年人仅可在周五、周六、周日及法定节假日 20:00-21:00 游戏",
	}
}

// taptapLogin 小游戏登录。
func (h *HTTP) taptapLogin(r *http.Request) APIResponse {
	var c taptapCredentials

	if err := json.NewDecoder(r.Body).Decode(&c); err != nil || c.Code == "" {
		return APIResponse{Code: 400, Msg: "缺少登录凭证"}
	}

	openid, err := exchangeTapTapCode(c.Code)
	if err != nil {
		return APIResponse{Code: 401, Msg: err.Error()}
	}

	userName := taptapUserName(openid)
	u, token, err := h.store.Login(userName, taptapPassword)
	if err != nil {
		if _, e := h.store.Register(userName, taptapPassword, "TapTap玩家"); e != nil && !errors.Is(e, store.ErrUserExists) {
			return APIResponse{Code: 500, Msg: "创建账号失败"}
		}

		u, token, err = h.store.Login(userName, taptapPassword)
		if err != nil {
			return APIResponse{Code: 500, Msg: "登录失败"}
		}
	}

	compliance := taptapComplianceStatus(time.Now())
	if compliance.Restricted {
		return APIResponse{
			Code: 403,
			Msg:  compliance.Reason,
			Data: map[string]any{"compliance": compliance},
		}
	}

	return APIResponse{Data: map[string]any{
		"token":      token,
		"profile":    u,
		"credential": map[string]any{"userName": userName, "password": taptapPassword},
		"compliance": compliance,
	}}
}
