<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Approvisionnement extends Model
{
    protected $fillable = [
        'boutique_id', 'fournisseur_id', 'user_id', 'reference', 'note',
    ];

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function boutique()
    {
        return $this->belongsTo(Boutique::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function lignes()
    {
        return $this->hasMany(ApprovisionnementLigne::class);
    }

     public static function genererReference(int $boutique_id): string
    {
        return DB::transaction(function () use ($boutique_id) {
            $count = self::where('boutique_id', $boutique_id)
                ->lockForUpdate()
                ->count();

            return 'APPRO-' . str_pad($count + 1, 5, '0', STR_PAD_LEFT);
        });
    }
}
