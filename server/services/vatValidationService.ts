/**
 * VAT Validation Service
 *
 * Validates EU/UK VAT IDs using official government APIs:
 * - VIES (VAT Information Exchange System) for EU
 * - HMRC API for UK
 *
 * Implements reverse charge logic for B2B SaaS transactions.
 */

import axios from 'axios';
import { logger } from '../lib/logger';
import { parseString } from 'xml2js';
import { promisify } from 'util';

const parseXML = promisify(parseString);

export interface VATValidationResult {
  valid: boolean;
  countryCode: string;
  vatNumber: string;
  companyName?: string;
  companyAddress?: string;
  validatedAt: Date;
  rawResponse: any;
  error?: string;
}

export interface TaxCalculation {
  taxRate: number;
  taxAmount: number;
  reverseCharge: boolean;
  taxNote: string | null;
}

/**
 * VAT Validation Service
 *
 * Handles VAT ID validation and tax calculation for international B2B SaaS
 */
export class VATValidationService {
  private readonly COMPANY_COUNTRY = process.env.COMPANY_COUNTRY || 'US';
  private readonly VIES_TIMEOUT = 10000; // 10 seconds
  private readonly HMRC_TIMEOUT = 10000;

  /**
   * Validate EU VAT number using VIES (VAT Information Exchange System)
   *
   * VIES API: https://ec.europa.eu/taxation_customs/vies/
   *
   * @param countryCode ISO 3166-1 alpha-2 country code (e.g., "DE", "FR")
   * @param vatNumber VAT number without country prefix
   */
  async validateEUVAT(countryCode: string, vatNumber: string): Promise<VATValidationResult> {
    try {
      const cleanVatNumber = this.cleanVATNumber(vatNumber, countryCode);

      logger.info('Validating EU VAT via VIES', {
        countryCode,
        vatNumber: cleanVatNumber,
      });

      // Call VIES SOAP API
      const soapRequest = this.buildVIESRequest(countryCode, cleanVatNumber);
      const response = await axios.post(
        'https://ec.europa.eu/taxation_customs/vies/services/checkVatService',
        soapRequest,
        {
          headers: {
            'Content-Type': 'text/xml; charset=utf-8',
            'SOAPAction': '',
          },
          timeout: this.VIES_TIMEOUT,
        }
      );

      const result = await this.parseVIESResponse(response.data);

      logger.info('VIES validation completed', {
        countryCode,
        vatNumber: cleanVatNumber,
        valid: result.valid,
      });

      return {
        valid: result.valid,
        countryCode,
        vatNumber: cleanVatNumber,
        companyName: result.name,
        companyAddress: result.address,
        validatedAt: new Date(),
        rawResponse: result,
      };

    } catch (error: any) {
      logger.error('VIES validation failed', {
        countryCode,
        vatNumber,
        error: error.message,
      });

      // VIES can be unreliable (MS_UNAVAILABLE, TIMEOUT, etc.)
      // Return validation failure but don't throw
      return {
        valid: false,
        countryCode,
        vatNumber,
        validatedAt: new Date(),
        rawResponse: null,
        error: error.message || 'VIES service unavailable',
      };
    }
  }

  /**
   * Validate UK VAT number using HMRC API
   *
   * HMRC API: https://developer.service.hmrc.gov.uk/api-documentation/docs/api/service/vat-registered-companies-api
   *
   * Note: HMRC API requires the full 9 or 12 digit VAT number (no GB prefix)
   *
   * @param vatNumber UK VAT number (9 or 12 digits)
   */
  async validateUKVAT(vatNumber: string): Promise<VATValidationResult> {
    try {
      const cleanVatNumber = this.cleanVATNumber(vatNumber, 'GB');

      logger.info('Validating UK VAT via HMRC', {
        vatNumber: cleanVatNumber,
      });

      // HMRC VAT API endpoint
      const response = await axios.get(
        `https://api.service.hmrc.gov.uk/organisations/vat/check-vat-number/lookup/${cleanVatNumber}`,
        {
          timeout: this.HMRC_TIMEOUT,
          validateStatus: (status) => status === 200 || status === 404,
        }
      );

      const valid = response.status === 200 && response.data?.target;

      logger.info('HMRC validation completed', {
        vatNumber: cleanVatNumber,
        valid,
      });

      return {
        valid,
        countryCode: 'GB',
        vatNumber: cleanVatNumber,
        companyName: response.data?.target?.name,
        companyAddress: response.data?.target?.address?.line1,
        validatedAt: new Date(),
        rawResponse: response.data,
      };

    } catch (error: any) {
      logger.error('HMRC validation failed', {
        vatNumber,
        error: error.message,
      });

      return {
        valid: false,
        countryCode: 'GB',
        vatNumber,
        validatedAt: new Date(),
        rawResponse: null,
        error: error.message || 'HMRC service unavailable',
      };
    }
  }

  /**
   * Determine if EU/UK reverse charge applies
   *
   * Reverse charge rules:
   * 1. EU B2B: Seller in one EU country, buyer in different EU country with valid VAT ID
   * 2. Non-EU seller → EU business with valid VAT ID
   * 3. UK is treated separately (post-Brexit)
   *
   * @param sellerCountry Your company's country (e.g., "US", "DE")
   * @param buyerCountry Customer's country
   * @param vatIdValid Is customer's VAT ID validated?
   * @param isBusinessCustomer Is customer a business?
   */
  shouldApplyReverseCharge(
    sellerCountry: string,
    buyerCountry: string,
    vatIdValid: boolean,
    isBusinessCustomer: boolean
  ): boolean {
    // Reverse charge only applies to B2B with valid VAT ID
    if (!isBusinessCustomer || !vatIdValid) {
      return false;
    }

    const euCountries = this.getEUCountries();
    const sellerInEU = euCountries.includes(sellerCountry);
    const buyerInEU = euCountries.includes(buyerCountry);

    // Rule 1: EU cross-border B2B (seller and buyer in different EU countries)
    if (sellerInEU && buyerInEU && sellerCountry !== buyerCountry) {
      return true;
    }

    // Rule 2: Non-EU seller → EU business
    if (!sellerInEU && buyerInEU) {
      return true;
    }

    // Rule 3: UK cross-border (treat UK separately post-Brexit)
    if (sellerCountry === 'GB' && buyerInEU) {
      return true; // UK → EU B2B reverse charge
    }

    if (sellerInEU && buyerCountry === 'GB') {
      return true; // EU → UK B2B reverse charge
    }

    // Non-EU seller → UK business
    if (!sellerInEU && !euCountries.includes(sellerCountry) && buyerCountry === 'GB') {
      return true;
    }

    return false;
  }

  /**
   * Calculate tax for an invoice
   *
   * Handles:
   * - EU/UK reverse charge (0% VAT, customer self-accounts)
   * - EU consumer VAT (charge at customer's rate)
   * - Non-EU/US sales (0% VAT)
   *
   * @param params Tax calculation parameters
   * @returns Tax calculation result
   */
  calculateTax(params: {
    sellerCountry: string;
    buyerCountry: string;
    buyerVATValid: boolean;
    isBusinessCustomer: boolean;
    amount: number;
  }): TaxCalculation {
    const reverseCharge = this.shouldApplyReverseCharge(
      params.sellerCountry,
      params.buyerCountry,
      params.buyerVATValid,
      params.isBusinessCustomer
    );

    // Reverse charge: Customer self-accounts for VAT
    if (reverseCharge) {
      return {
        taxRate: 0,
        taxAmount: 0,
        reverseCharge: true,
        taxNote: this.getReverseChargeNote(params.buyerCountry),
      };
    }

    const euCountries = this.getEUCountries();
    const buyerInEU = euCountries.includes(params.buyerCountry);
    const buyerIsUK = params.buyerCountry === 'GB';

    // EU consumer or business with invalid VAT = charge VAT
    if (buyerInEU && (!params.buyerVATValid || !params.isBusinessCustomer)) {
      const vatRate = this.getVATRate(params.buyerCountry);
      return {
        taxRate: vatRate,
        taxAmount: parseFloat((params.amount * vatRate / 100).toFixed(2)),
        reverseCharge: false,
        taxNote: `${params.buyerCountry} VAT at ${vatRate}%`,
      };
    }

    // UK consumer or business with invalid VAT = charge UK VAT
    if (buyerIsUK && (!params.buyerVATValid || !params.isBusinessCustomer)) {
      const ukVatRate = 20; // UK standard rate
      return {
        taxRate: ukVatRate,
        taxAmount: parseFloat((params.amount * ukVatRate / 100).toFixed(2)),
        reverseCharge: false,
        taxNote: `UK VAT at ${ukVatRate}%`,
      };
    }

    // Non-EU/UK = no VAT (rest of world, US, Canada, etc.)
    return {
      taxRate: 0,
      taxAmount: 0,
      reverseCharge: false,
      taxNote: null,
    };
  }

  /**
   * Get reverse charge notation for invoice
   */
  private getReverseChargeNote(buyerCountry: string): string {
    const euCountries = this.getEUCountries();
    const isEU = euCountries.includes(buyerCountry);

    if (isEU) {
      return 'VAT Reverse Charge Applies - Article 44 of EU VAT Directive 2006/112/EC. ' +
             'The customer is responsible for accounting for VAT in their jurisdiction pursuant to the reverse charge mechanism.';
    }

    if (buyerCountry === 'GB') {
      return 'VAT Reverse Charge Applies - UK VAT Act 1994, Section 7A. ' +
             'The customer is responsible for accounting for VAT in the United Kingdom pursuant to the reverse charge mechanism.';
    }

    return 'VAT Reverse Charge Applies. The customer is responsible for accounting for VAT in their jurisdiction.';
  }

  /**
   * Clean and normalize VAT number
   *
   * @param vatNumber Raw VAT number from user input
   * @param countryCode Country code
   * @returns Cleaned VAT number (no spaces, dashes, or country prefix)
   */
  private cleanVATNumber(vatNumber: string, countryCode: string): string {
    let clean = vatNumber.toUpperCase().replace(/[^A-Z0-9]/g, '');

    // Remove country prefix if present (e.g., "DE123456789" → "123456789")
    if (clean.startsWith(countryCode)) {
      clean = clean.substring(countryCode.length);
    }

    return clean;
  }

  /**
   * Build VIES SOAP request XML
   */
  private buildVIESRequest(countryCode: string, vatNumber: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:tns1="urn:ec.europa.eu:taxud:vies:services:checkVat:types"
               xmlns:impl="urn:ec.europa.eu:taxud:vies:services:checkVat">
  <soap:Header/>
  <soap:Body>
    <tns1:checkVat xmlns:tns1="urn:ec.europa.eu:taxud:vies:services:checkVat:types">
      <tns1:countryCode>${countryCode}</tns1:countryCode>
      <tns1:vatNumber>${vatNumber}</tns1:vatNumber>
    </tns1:checkVat>
  </soap:Body>
</soap:Envelope>`;
  }

  /**
   * Parse VIES SOAP response XML
   */
  private async parseVIESResponse(xml: string): Promise<any> {
    try {
      const result: any = await parseXML(xml, { explicitArray: false });

      const body = result?.['soap:Envelope']?.['soap:Body'];
      const checkVatResponse = body?.['ns2:checkVatResponse'] || body?.['checkVatResponse'];

      if (!checkVatResponse) {
        throw new Error('Invalid VIES response structure');
      }

      return {
        valid: checkVatResponse.valid === 'true',
        name: checkVatResponse.name || undefined,
        address: checkVatResponse.address || undefined,
        requestDate: checkVatResponse.requestDate,
      };
    } catch (error) {
      logger.error('Failed to parse VIES response', { error, xml });
      throw error;
    }
  }

  /**
   * Get list of EU member states (as of 2026)
   *
   * Note: UK left EU (Brexit) - treated separately
   */
  private getEUCountries(): string[] {
    return [
      'AT', // Austria
      'BE', // Belgium
      'BG', // Bulgaria
      'HR', // Croatia
      'CY', // Cyprus
      'CZ', // Czech Republic
      'DK', // Denmark
      'EE', // Estonia
      'FI', // Finland
      'FR', // France
      'DE', // Germany
      'GR', // Greece
      'HU', // Hungary
      'IE', // Ireland
      'IT', // Italy
      'LV', // Latvia
      'LT', // Lithuania
      'LU', // Luxembourg
      'MT', // Malta
      'NL', // Netherlands
      'PL', // Poland
      'PT', // Portugal
      'RO', // Romania
      'SK', // Slovakia
      'SI', // Slovenia
      'ES', // Spain
      'SE', // Sweden
    ];
  }

  /**
   * Get standard VAT rate by country (2026 rates)
   *
   * @param countryCode ISO 3166-1 alpha-2 country code
   * @returns VAT rate percentage
   */
  private getVATRate(countryCode: string): number {
    const rates: Record<string, number> = {
      // EU Countries
      'AT': 20, // Austria
      'BE': 21, // Belgium
      'BG': 20, // Bulgaria
      'HR': 25, // Croatia
      'CY': 19, // Cyprus
      'CZ': 21, // Czech Republic
      'DK': 25, // Denmark
      'EE': 20, // Estonia (changed from 22% to 20% in 2024)
      'FI': 24, // Finland (changed from 25.5% to 24% in 2024)
      'FR': 20, // France
      'DE': 19, // Germany
      'GR': 24, // Greece
      'HU': 27, // Hungary (highest in EU)
      'IE': 23, // Ireland
      'IT': 22, // Italy
      'LV': 21, // Latvia
      'LT': 21, // Lithuania
      'LU': 17, // Luxembourg (lowest in EU)
      'MT': 18, // Malta
      'NL': 21, // Netherlands
      'PL': 23, // Poland
      'PT': 23, // Portugal
      'RO': 19, // Romania
      'SK': 20, // Slovakia
      'SI': 22, // Slovenia
      'ES': 21, // Spain
      'SE': 25, // Sweden

      // UK (post-Brexit)
      'GB': 20, // United Kingdom

      // Non-EU countries with VAT-like systems
      'CH': 7.7, // Switzerland (low rate)
      'NO': 25,  // Norway
      'IS': 24,  // Iceland
    };

    return rates[countryCode] || 0;
  }
}

// Export singleton instance
export const vatValidationService = new VATValidationService();
