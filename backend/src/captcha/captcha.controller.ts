import { Controller, Get } from '@nestjs/common';
import { CaptchaService } from './captcha.service';

/** 取得驗證碼，供陳情表單與案件查詢使用 */
@Controller('captcha')
export class CaptchaController {
  constructor(private captchaService: CaptchaService) {}

  @Get()
  getCaptcha() {
    return this.captchaService.generate();
  }
}
