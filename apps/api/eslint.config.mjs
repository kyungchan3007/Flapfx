import config from "@hav/config/eslint";

// 경로 코드는 주소 값을 validate → c.req.valid 로만 읽음 (작업 0626)
//   캐시 이름에는 검사를 통과한 값만 들어감 → 그대로 읽으면 값이 다른 요청이 같은 캐시를 씀
const RAW = "/^(query|queries|url|raw)$/";
const message = '주소 값은 validate("query", …) 를 cached() 앞에 두고 c.req.valid("query") 로 읽으세요. 그대로 읽으면 캐시에서 다른 응답이 섞입니다.';
const REQ = [":matches([object.property.name='req'], [object.name='req'])"];

export default [
  ...config(import.meta.dirname),
  {
    files: ["src/features/**/*.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `MemberExpression${REQ}[computed=false][property.name=${RAW}]`, message },
        { selector: `MemberExpression${REQ}[computed=true][property.value=${RAW}]`, message },
        { selector: `VariableDeclarator:matches([init.property.name='req'], [init.name='req']) > ObjectPattern > Property[key.name=${RAW}]`, message },
      ],
    },
  },
];
