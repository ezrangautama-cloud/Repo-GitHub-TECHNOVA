<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    /**
     * Display dynamic featured data for the Homepage.
     */
    public function index(): JsonResponse
    {
        $featuredProjects = Produk::with('kategori')
            ->whereHas('kategori', function ($query): void {
                $query->where('nama_kategori', 'Projects');
            })
            ->latest()
            ->take(3)
            ->get()
            ->map(function (Produk $project): array {
                return [
                    'id' => $project->id,
                    'nama_produk' => $project->nama_produk,
                    'level' => $project->level,
                    'format' => $project->format,
                    'deskripsi' => $project->deskripsi,
                    'harga' => (float) $project->harga,
                    'is_free' => (float) $project->harga <= 0,
                    'thumbnail_url' => $project->thumbnail_url,
                    'kategori' => $project->kategori?->nama_kategori,
                ];
            });

        $services = Produk::with('kategori')
            ->whereHas('kategori', function ($query): void {
                $query->whereNotIn('nama_kategori', ['Courses', 'Digital Products', 'Projects']);
            })
            ->latest()
            ->take(4)
            ->get()
            ->each(fn (Produk $s) => $s->makeHidden(['file_url', 'pdf_url']));

        $courses = Produk::with('kategori')
            ->whereHas('kategori', function ($query): void {
                $query->where('nama_kategori', 'Courses');
            })
            ->latest()
            ->take(4)
            ->get()
            ->map(function (Produk $course): array {
                return [
                    'id' => $course->id,
                    'nama_produk' => $course->nama_produk,
                    'level' => $course->level,
                    'format' => $course->format,
                    'deskripsi' => $course->deskripsi,
                    'harga' => (float) $course->harga,
                    'thumbnail_url' => $course->thumbnail_url,
                    'kategori' => $course->kategori?->nama_kategori,
                ];
            });

        return response()->json([
            'message' => 'Homepage data retrieved successfully',
            'data' => [
                'featured_projects' => $featuredProjects,
                'featured_services' => $services,
                'featured_courses' => $courses,
            ],
        ]);
    }
}
