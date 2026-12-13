<?php

namespace App\Http\Requests\Admin;

use App\Support\LevelNormalizer;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Standardize level tag input before validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('level')) {
            $this->merge([
                'level' => LevelNormalizer::normalize($this->input('level') !== null ? (string) $this->input('level') : null),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'id_kategori' => ['required', 'integer', 'exists:kategori_produks,id'],
            'nama_produk' => ['required', 'string', 'max:150'],
            'level' => ['nullable', 'string', Rule::in(LevelNormalizer::CANONICAL_LEVELS)],
            'format' => ['nullable', 'string', 'max:100'],
            'deskripsi' => ['nullable', 'string'],
            'manfaat' => ['nullable', 'array'],
            'manfaat.*' => ['string', 'max:255'],
            'yang_didapatkan' => ['nullable', 'array'],
            'yang_didapatkan.*' => ['string', 'max:255'],
            'persyaratan' => ['nullable', 'string'],
            'harga' => ['required', 'numeric', 'min:0'],
            'file_url' => ['nullable', 'string', 'max:500'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'file' => ['nullable', 'file', 'mimes:pdf,zip,rar,slx,doc,docx,csv,txt', 'max:51200'],
        ];
    }

    /**
     * Custom validation messages in Indonesian.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'id_kategori.required' => 'Kategori produk wajib dipilih.',
            'id_kategori.exists' => 'Kategori produk tidak ditemukan.',
            'nama_produk.required' => 'Nama produk/kursus wajib diisi.',
            'level.in' => 'Tag level harus berupa Pemula, Menengah, atau Lanjutan.',
            'harga.required' => 'Harga produk/kursus wajib diisi.',
            'harga.numeric' => 'Harga harus berupa angka.',
            'harga.min' => 'Harga minimal 0.',
            'file.mimes' => 'Format file harus berupa PDF, ZIP, RAR, SLX, DOC/DOCX, CSV, atau TXT.',
            'file.max' => 'Ukuran file maksimal 50 MB.',
        ];
    }
}
